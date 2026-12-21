const manualHooks = new Set(['useMemo', 'useCallback']);

function getStaticName(node, computed = false) {
  if (!computed && node.type === 'Identifier') return node.name;
  if (node.type === 'Literal') return node.value;
}

export default {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: {
      preferCompiler:
        'React Compiler의 자동 메모이제이션을 사용해요. 수동 제어가 필요한 경우 이유를 남겨요.',
    },
  },
  create(context) {
    const { sourceCode } = context;

    function report(node) {
      context.report({ node, messageId: 'preferCompiler' });
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value !== 'react' || node.importKind === 'type') return;

        for (const specifier of node.specifiers) {
          if (specifier.type === 'ImportSpecifier') {
            if (
              specifier.importKind !== 'type' &&
              manualHooks.has(getStaticName(specifier.imported))
            ) {
              report(specifier);
            }
            continue;
          }

          // React의 default·namespace import 선언을 추적해 별칭과 동명의 지역 변수를 구분해요.
          const binding = sourceCode
            .getDeclaredVariables(node)
            .find((variable) => variable.name === specifier.local.name);
          for (const reference of binding?.references ?? []) {
            const identifier = reference.identifier;
            const parent = identifier.parent;

            if (
              parent.type === 'MemberExpression' &&
              parent.object === identifier &&
              manualHooks.has(getStaticName(parent.property, parent.computed))
            ) {
              report(parent);
            }
            if (
              parent.type === 'VariableDeclarator' &&
              parent.init === identifier &&
              parent.id.type === 'ObjectPattern'
            ) {
              for (const property of parent.id.properties) {
                if (
                  property.type === 'Property' &&
                  manualHooks.has(getStaticName(property.key, property.computed))
                )
                  report(property);
              }
            }
          }
        }
      },
    };
  },
};
