# 장독대국어논술학원 홈페이지 (dokdaejjang.kr)

2026-11-29 리뉴얼 버전.

| 폴더 | 내용 |
|---|---|
| `public/` | 실제로 공개되는 사이트 (Vercel 이 이 폴더를 그대로 올림, 빌드 없음) |
| `src/` | 수정용 원본 코드. `python tools/build-site.py` 로 `dist/` 를 만든 뒤 `public/` 에 덮어씀 |
| `_backup_old_site_20261129/` | 리뉴얼 전 사이트 파일 전체 (백업, 공개되지 않음) |

리뉴얼 전 상태는 브랜치 `backup/old-site-20261129` 와 태그 `old-site-20261129` 에도 그대로 남아 있습니다.

되돌리기: Vercel > dokdaejjang-site > Deployments 에서 이전 배포의 Instant Rollback.
