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
