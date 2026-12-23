// Node HTTP 서버와 Vite 렌더 엔트리가 공유하는 실행 계약이에요.
export type RenderPage = (request: Request, template: string) => Promise<Response>;
