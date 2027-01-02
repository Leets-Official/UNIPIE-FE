// 공통 아이콘이 준비되면 교체할 임시 장식 아이콘이에요. 색상은 부모의 글자색을 따라요.
export function ChevronRightIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      style={{ flex: 'none' }}
    >
      <path d="M9.7 18 8.3 16.6 12.9 12 8.3 7.4 9.7 6l6 6-6 6Z" fill="currentColor" />
    </svg>
  );
}
