import { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import rule from './require-typed-route-params.mjs';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

tester.run('require-typed-route-params', rule, {
  valid: [
    "import { router } from 'expo-router'; router.push('/');",
    "import { router } from 'expo-router'; router.replace(createHomeHref({ confirmed: 'true' }));",
    "import { useRouter } from 'expo-router'; const navigation = useRouter(); navigation.setParams(typedParams);",
    "import { router } from 'expo-router'; router.setParams({ confirmed: 'true' } satisfies RouteParams);",
    "import { Link as AppLink } from 'expo-router'; <AppLink href={createHomeHref()} />;",
    "import { Link } from 'expo-router'; <Link href='https://example.com/?ref=example' />;",
    "import { Link } from 'expo-router'; <Link href={`${externalUrl}?ref=example`} />;",
    "import { Link } from 'expo-router'; <Link href='/#section?title' />;",
    "import { router } from 'another-router'; router.push({ pathname: '/', params: {} });",
    "import { Link } from './Link'; <Link href={{ pathname: '/', params: {} }} />;",
    "import { router } from 'expo-router'; function example(router) { router.push({ params: {} }); }",
    "import { Link } from 'expo-router'; function Example(Link) { return <Link href={{ params: {} }} />; }",
    "// router.push({ params: {} });\nconst text = 'router.push({ params: {} })';",
  ].map((code) => ({ code, filename: 'example.tsx' })),
  invalid: [
    {
      code: "import { router } from 'expo-router'; router.push({ pathname: '/', params: { confirmed: 'true' } });",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { router as navigation } from 'expo-router'; navigation.replace({ pathname: '/', 'params': {} });",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { useRouter as useNavigation } from 'expo-router'; const nav = useNavigation(); nav['navigate']({ pathname: '/', ['params']: {} });",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { useRouter } from 'expo-router'; useRouter().dismissTo({ pathname: '/', params: {} } as const);",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { router } from 'expo-router'; const nav = router; nav.prefetch({ pathname: '/', params: {} } satisfies Href);",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { router } from 'expo-router'; router.push('/?confirmed=true');",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { router } from 'expo-router'; router.push(`/${screen}?confirmed=${confirmed}`);",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { useRouter } from 'expo-router'; const { push: go } = useRouter(); go({ pathname: '/', params: {} });",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import { router } from 'expo-router'; router.setParams({ confirmed: 'true' });",
      errors: [{ messageId: 'useTypedParams' }],
    },
    {
      code: "import * as Expo from 'expo-router'; const nav = Expo.useRouter(); nav.setParams({ confirmed: 'true' } as const);",
      errors: [{ messageId: 'useTypedParams' }],
    },
    {
      code: "import { Link as AppLink } from 'expo-router'; <AppLink href={{ pathname: '/', params: {} }} />;",
      errors: [{ messageId: 'useTypedHref' }],
    },
    {
      code: "import * as Expo from 'expo-router'; <Expo.Link href='/?confirmed=true' />;",
      errors: [{ messageId: 'useTypedHref' }],
    },
  ].map((test) => ({ ...test, filename: 'example.tsx' })),
});
