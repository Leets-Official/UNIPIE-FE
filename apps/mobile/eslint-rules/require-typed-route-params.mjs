const navigationMethods = new Set(['push', 'replace', 'navigate', 'dismissTo', 'prefetch']);

const expressionWrappers = new Set([
  'ChainExpression',
  'TSAsExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
  'TSNonNullExpression',
]);

function unwrap(node) {
  while (node && expressionWrappers.has(node.type)) {
    node = node.expression;
  }
  return node;
}

function getStaticName(node, computed = false) {
  if (!computed && ['Identifier', 'JSXIdentifier'].includes(node.type)) {
    return node.name;
  }
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return node.value;
  }
}

function isInternalPath(path) {
  return (
    (path.startsWith('/') && !path.startsWith('//')) ||
    path.startsWith('./') ||
    path.startsWith('../') ||
    path.startsWith('?')
  );
}

function hasQuery(path) {
  return path.split('#', 1)[0].includes('?');
}

function hasInlineHrefParams(argument) {
  const node = unwrap(argument);
  if (node?.type === 'ObjectExpression') {
    return node.properties.some(
      (property) =>
        property.type === 'Property' && getStaticName(property.key, property.computed) === 'params',
    );
  }
  if (node?.type === 'Literal' && typeof node.value === 'string') {
    return isInternalPath(node.value) && hasQuery(node.value);
  }
  if (node?.type === 'TemplateLiteral') {
    const parts = node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw);
    return isInternalPath(parts[0]) && hasQuery(parts.join(''));
  }
  return false;
}

export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      useTypedHref: '라우트 스키마에서 추론한 타입을 받는 href 생성 함수를 사용해요.',
      useTypedParams: 'setParams에는 라우트 스키마로 타입을 확인한 값을 전달해요.',
    },
  },
  create(context) {
    const { sourceCode } = context;

    // 실제 선언을 확인해 같은 이름의 지역 변수와 Expo Router의 API를 구분해요.
    function getDefinition(node) {
      if (!node || !['Identifier', 'JSXIdentifier'].includes(node.type)) return;

      for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
        const binding = scope.set.get(node.name);
        if (binding) return binding.defs.length === 1 ? binding.defs[0] : undefined;
      }
    }

    function getExpoImport(node) {
      const definition = getDefinition(node);
      if (
        definition?.type === 'ImportBinding' &&
        definition.parent.source.value === 'expo-router'
      ) {
        return definition.node;
      }
    }

    function getExpoExportName(expression) {
      const node = unwrap(expression);
      if (!node) return;

      if (['MemberExpression', 'JSXMemberExpression'].includes(node.type)) {
        if (getExpoImport(node.object)?.type === 'ImportNamespaceSpecifier') {
          return getStaticName(node.property, node.computed);
        }
        return;
      }

      const specifier = getExpoImport(node);
      if (specifier?.type === 'ImportSpecifier') {
        return getStaticName(specifier.imported);
      }
    }

    function isRouterValue(expression) {
      const node = unwrap(expression);
      return (
        getExpoExportName(node) === 'router' ||
        (node?.type === 'CallExpression' && getExpoExportName(node.callee) === 'useRouter')
      );
    }

    function isRouter(expression) {
      if (isRouterValue(expression)) return true;

      const definition = getDefinition(unwrap(expression));
      return (
        definition?.type === 'Variable' &&
        definition.parent.kind === 'const' &&
        definition.node.id.type === 'Identifier' &&
        isRouterValue(definition.node.init)
      );
    }

    function getRouterMethod(callee) {
      const node = unwrap(callee);
      if (node.type === 'MemberExpression' && isRouter(node.object)) {
        return getStaticName(node.property, node.computed);
      }

      const definition = getDefinition(node);
      if (
        definition?.type === 'Variable' &&
        definition.parent.kind === 'const' &&
        definition.node.id.type === 'ObjectPattern' &&
        isRouter(definition.node.init)
      ) {
        const property = definition.node.id.properties.find(
          (property) => property.type === 'Property' && property.value === definition.name,
        );
        if (property) return getStaticName(property.key, property.computed);
      }
    }

    return {
      CallExpression(node) {
        const method = getRouterMethod(node.callee);
        const argument = node.arguments[0];

        // 인라인 입력을 검사해 Expo의 경로 타입만으로는 검증하기 어려운 검색 파라미터를 보호해요.
        if (navigationMethods.has(method) && hasInlineHrefParams(argument)) {
          context.report({ node: argument, messageId: 'useTypedHref' });
        } else if (
          method === 'setParams' &&
          argument?.type !== 'TSSatisfiesExpression' &&
          unwrap(argument)?.type === 'ObjectExpression'
        ) {
          context.report({ node: argument, messageId: 'useTypedParams' });
        }
      },
      JSXOpeningElement(node) {
        if (getExpoExportName(node.name) !== 'Link') return;

        const href = node.attributes.find(
          (attribute) => attribute.type === 'JSXAttribute' && attribute.name.name === 'href',
        );
        const value = href?.value;
        const argument = value?.type === 'JSXExpressionContainer' ? value.expression : value;

        if (hasInlineHrefParams(argument)) {
          context.report({ node: value, messageId: 'useTypedHref' });
        }
      },
    };
  },
};
