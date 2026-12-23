import { isBuiltin } from 'node:module';

const functionBoundaries = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
  'ClassBody',
]);

// 같은 표현식의 조건과 분기 안에서 중첩된 삼항을 검사해요.
export const noNestedTernary = {
  meta: {
    type: 'suggestion',
    schema: [],
    messages: { nested: '중첩 삼항 연산을 if, switch 또는 조기 반환으로 분리해요.' },
  },
  create(context) {
    return {
      ConditionalExpression(node) {
        for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
          if (functionBoundaries.has(ancestor.type)) return;
          if (ancestor.type === 'ConditionalExpression') {
            context.report({ node, messageId: 'nested' });
            return;
          }
        }
      },
    };
  },
};

// React에서 숫자 조건의 0이나 NaN이 자식으로 렌더링되는 것을 예방해요.
export const noNumericJsxGuard = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      numericGuard:
        'JSX의 && 조건은 숫자를 직접 전달하지 말고 의도에 맞는 boolean 비교식을 사용해요.',
    },
  },
  create(context) {
    const { program, esTreeNodeToTSNodeMap } = context.sourceCode.parserServices;
    const checker = program.getTypeChecker();
    const numberType = checker.getNumberType();
    const bigintType = checker.getBigIntType();
    const booleanType = checker.getBooleanType();

    function isNumericGuard(expression) {
      const type = checker.getTypeAtLocation(esTreeNodeToTSNodeMap.get(expression));
      const constraint = checker.getBaseConstraintOfType(type) ?? type;
      const variants = constraint.isUnion() ? constraint.types : [constraint];

      return variants.some(
        (variant) =>
          (checker.isTypeAssignableTo(variant, numberType) ||
            checker.isTypeAssignableTo(variant, bigintType)) &&
          !checker.isTypeAssignableTo(variant, booleanType),
      );
    }

    function checkRenderedExpression(expression, knownRendered, suppressFalsy = false) {
      if (expression.type === 'JSXElement' || expression.type === 'JSXFragment') {
        return true;
      }
      if (expression.type === 'LogicalExpression') {
        const rightHasJsx = checkRenderedExpression(expression.right, knownRendered, suppressFalsy);
        // ||의 왼쪽에서 반환된 0이나 NaN은 뒤의 값으로 대체돼요.
        const leftHasJsx =
          expression.operator !== '&&' &&
          checkRenderedExpression(
            expression.left,
            knownRendered,
            suppressFalsy || expression.operator === '||',
          );
        if (
          expression.operator === '&&' &&
          !suppressFalsy &&
          (knownRendered || rightHasJsx) &&
          isNumericGuard(expression.left)
        ) {
          context.report({ node: expression.left, messageId: 'numericGuard' });
        }
        return rightHasJsx || leftHasJsx;
      }
      if (expression.type === 'ConditionalExpression') {
        const consequentHasJsx = checkRenderedExpression(
          expression.consequent,
          knownRendered,
          suppressFalsy,
        );
        const alternateHasJsx = checkRenderedExpression(
          expression.alternate,
          knownRendered,
          suppressFalsy,
        );
        return consequentHasJsx || alternateHasJsx;
      }
      if (
        [
          'TSAsExpression',
          'TSSatisfiesExpression',
          'TSNonNullExpression',
          'TSTypeAssertion',
        ].includes(expression.type)
      ) {
        return checkRenderedExpression(expression.expression, knownRendered, suppressFalsy);
      }
      return false;
    }

    return {
      JSXExpressionContainer(node) {
        // JSX 속성이나 독립 함수의 계산은 렌더링 자식 조건과 구분해요.
        if (node.parent.type === 'JSXElement' || node.parent.type === 'JSXFragment') {
          checkRenderedExpression(node.expression, true);
        }
      },
      ReturnStatement(node) {
        // JSX를 직접 반환하는 조건식도 검사하고 일반 계산 결과에는 제한을 적용하지 않아요.
        if (node.argument) {
          checkRenderedExpression(node.argument, false);
        }
      },
      ArrowFunctionExpression(node) {
        if (node.body.type !== 'BlockStatement') {
          checkRenderedExpression(node.body, false);
        }
      },
    };
  },
};

function staticModuleName(node) {
  if (node?.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node?.type === 'TemplateLiteral' && node.expressions.length === 0) {
    return node.quasis[0].value.cooked;
  }
}

// 정적 import, 동적 import와 require의 실제 모듈 이름을 같은 기준으로 검사해요.
export const noRestrictedRuntimeImports = {
  meta: {
    type: 'problem',
    schema: [
      {
        type: 'object',
        properties: {
          axios: { type: 'boolean' },
          nodeBuiltins: { type: 'boolean' },
          nodeRelativeExtensions: { type: 'boolean' },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      axios: '공통 Axios 클라이언트를 사용해요.',
      nodeBuiltin: 'Node.js 내장 모듈은 서버 전용 코드에서만 사용해요.',
      nodeRelativeExtension:
        'Node.js에서 직접 실행하는 파일의 상대 import에는 .ts 또는 .json 확장자를 써요.',
    },
  },
  create(context) {
    const {
      axios = false,
      nodeBuiltins = false,
      nodeRelativeExtensions = false,
    } = context.options[0] ?? {};
    const { sourceCode } = context;

    function check(node, source) {
      const name = staticModuleName(source);
      if (!name) return;
      if (axios && (name === 'axios' || name.startsWith('axios/'))) {
        context.report({ node, messageId: 'axios' });
      }
      if (nodeBuiltins && (name.startsWith('node:') || isBuiltin(name))) {
        context.report({ node, messageId: 'nodeBuiltin' });
      }
      if (
        nodeRelativeExtensions &&
        (name.startsWith('./') || name.startsWith('../')) &&
        !name.endsWith('.ts') &&
        !name.endsWith('.json')
      ) {
        context.report({ node, messageId: 'nodeRelativeExtension' });
      }
    }

    function checkDeclaration(node) {
      if (node.importKind === 'type' || node.exportKind === 'type') return;
      if (
        node.specifiers?.length &&
        node.specifiers.every(
          (specifier) => specifier.importKind === 'type' || specifier.exportKind === 'type',
        )
      ) {
        return;
      }
      check(node, node.source);
    }

    return {
      ImportDeclaration: checkDeclaration,
      ExportNamedDeclaration: checkDeclaration,
      ExportAllDeclaration: checkDeclaration,
      ImportExpression(node) {
        check(node, node.source);
      },
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || node.callee.name !== 'require') return;
        // 같은 이름의 지역 함수는 모듈 로더로 취급하지 않아요.
        for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
          const binding = scope.set.get('require');
          if (binding?.defs.length) return;
          if (binding) break;
        }
        check(node, node.arguments[0]);
      },
    };
  },
};
