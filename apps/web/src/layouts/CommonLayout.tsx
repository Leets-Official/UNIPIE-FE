import styled from '@emotion/styled';
import { Link, Outlet, useRouter } from '@tanstack/react-router';

export function CommonLayout() {
  const router = useRouter();
  const menu = Object.values({ ...router.routesByPath })
    .flatMap((route) => {
      const item = route.options.staticData?.commonMenu;
      return item ? [{ ...item, to: route.to }] : [];
    })
    .sort((a, b) => a.order - b.order);

  return (
    <Container>
      <nav aria-label="주요 메뉴">
        {menu.map(({ to, label }) => (
          <Link key={to} to={to} activeOptions={{ exact: true, includeSearch: false }}>
            {label}
          </Link>
        ))}
      </nav>
      <main>
        <Outlet />
      </main>
    </Container>
  );
}

const Container = styled.div`
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr;

  nav {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--eli-layout-scale-2);
    padding: var(--eli-layout-scale-3);
    border-bottom: 1px solid var(--eli-border-subtle);
  }

  nav a {
    padding: var(--eli-layout-scale-3) var(--eli-layout-scale-4);
    color: var(--eli-foreground-default);
    text-decoration: none;
  }

  nav a[aria-current='page'] {
    color: var(--eli-foreground-strong);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  main {
    display: grid;
    place-items: center;
    padding: var(--eli-layout-scale-6);
  }
`;
