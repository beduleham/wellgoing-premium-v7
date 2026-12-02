# 문의 API 운영 준비

현재 실제 접수 서비스가 지정되지 않았으므로 **API는 기본적으로 비활성**입니다. 이 구현·테스트는 실제 문의를 발송하거나 저장하지 않았습니다. 서버 환경변수 네 개를 모두 설정하기 전에는 `GET /api/inquiry`가 `{ "available": false }`, POST가 HTTP 503을 반환합니다.

## 구성

- `api/inquiry.js`: Vercel의 Node.js CommonJS 서버리스 함수. 외부 패키지 불필요.
- `_build/inquiry/inquiry.test.cjs`: DNS와 수신 서버를 모의 객체로 대체하는 Node 테스트. 실제 네트워크 호출 없음.
- 브라우저는 GET으로 설정 여부를 확인하고, true일 때만 서버 접수 기능을 제공합니다. false이거나 네트워크 오류이면 이메일 작성·내용 복사 같은 대체 방법을 안내합니다.
- GET의 `available`은 **설정 유효성**만 나타내며 수신 시스템 정상 작동이나 문의 접수를 보장하지 않습니다.

## 활성화 전에 필요한 것

현재 개인정보 안내는 실제 접수 서비스·보유기간·운영 책임자 등을 최종 확정하기 전 상태입니다. 문의 접수·저장 서비스와 운영 주체를 먼저 정하고, 수신 서비스가 아래 응답 계약을 구현해야 합니다. 문의 데이터 보관·접근·파기 정책을 확인한 뒤 현재 개인정보 안내를 실제 운영 방식에 맞게 확정하세요. 서비스와 동작 확인 전에는 `INQUIRY_ENABLED`를 켜지 않습니다.

Vercel의 서버 환경변수에만 다음 값을 설정합니다. 저장소·HTML·브라우저 JavaScript나 `PUBLIC`/`NEXT_PUBLIC` 환경변수에 토큰을 넣지 않습니다.

| 환경변수 | 값 |
| --- | --- |
| `INQUIRY_ENABLED` | 정확히 `true`일 때만 활성화. 나머지는 비활성 |
| `INQUIRY_WEBHOOK_URL` | 운영자가 승인한 공개 HTTPS 수신 주소. 기본 443 포트만 허용. 사용자 정보가 포함된 URL·리디렉션·내부 주소 불가 |
| `INQUIRY_WEBHOOK_TOKEN` | 수신 서비스 검증용 비밀 토큰. 서버에서 Authorization Bearer 헤더로 전송 |
| `INQUIRY_ALLOWED_ORIGINS` | 홈페이지의 정확한 HTTPS origin을 쉼표로 구분. 예: `https://wellgoing.example.com,https://www.wellgoing.example.com`. 와일드카드·경로 불가 |

주소 변경·새 도메인 적용 시 허용 origin도 함께 확인합니다. API는 같은 origin의 페이지에서 호출하도록 구성합니다. 별도 교차 출처 호출용 CORS나 OPTIONS를 제공하지 않습니다.

활성화 전 수신 서버에서 토큰을 검증하고, `Idempotency-Key`/`requestId`의 중복 접수를 처리해야 합니다. 확정 전에 개인정보를 포함하지 않는 샌드박스 데이터로 성공·실패 동작을 검증합니다. 필요하면 배포 플랫폼 또는 수신 서비스에서 요청 빈도 제한·스팸 차단을 설정합니다. **origin 검사와 숨김 필드는 인증이나 완전한 스팸 방지 수단이 아닙니다.**

## 요청 계약

POST는 `Content-Type: application/json` 및 허용된 `Origin`이 필요합니다. 요청 URL이나 본문으로 수신 서버를 선택할 수 없습니다.

```json
{
  "type": "institution",
  "product": "body-shield",
  "purpose": "supply",
  "name": "담당자",
  "org": "기관명",
  "email": "contact@example.com",
  "phone": "",
  "message": "기관 공급과 관련해 문의합니다.",
  "consent": true,
  "website": "",
  "locale": "ko",
  "requestId": "a0886c67-5014-4cce-9e73-c09d6bf637c1"
}
```

- `type`: product / institution / ai / global / partnership.
- `product`: body-shield / dent-shield / ai-care / 빈 문자열. 생략 가능.
- `purpose`: purchase / supply / documents / development / partnership / demo / other / 빈 문자열. 생략 가능.
- `name`: 1~80자, `org`: 0~100자, `email`: 주소 형식·최대254자, `phone`: 0~50자, `message`: 10~4,000자. 문자열을 trim한 뒤 검증합니다.
- `consent`: boolean true만 허용. `locale`: ko / en. `requestId`: UUID.
- `website`: 숨김 스팸 판별 필드. 빈 문자열 또는 생략만 허용하며 수신 서버로는 빈 문자열을 전달합니다.
- 알려지지 않은 필드·잘못된 타입·제어문자·32KiB 초과 본문을 거부합니다. 선택 필드는 서버에서 빈 문자열로 정규화합니다.
- HTML로 렌더링하지 않는 일반 텍스트 데이터입니다. 수신 서비스에서 이메일·대시보드를 만들 때 출력 맥락에 맞는 escaping을 수행해야 합니다.

## 수신 서비스 응답 계약

실제 접수·저장이 확인된 경우에만 다음과 같이 응답합니다.

```json
{ "ok": true, "reference": "WG-2026-0001" }
```

서버는 **2xx 상태 + boolean `ok: true` + 비어 있지 않은 120자 이하의 reference**를 모두 확인해야 사용자에게 성공을 반환합니다. `HTTP 200`만 반환하거나, 빈 응답·HTML·`{"ok":true}`만 반환하는 서비스는 성공으로 인정하지 않습니다. 완료 전에 긍정 응답부터 반환하는 수신 흐름을 연결하지 마세요. 실패한 요청을 성공처럼 표시하지 않도록 수신 서비스가 책임져야 합니다.

`requestId`를 `Idempotency-Key` 헤더에도 전달합니다. 동일 요청 재시도는 같은 requestId를 유지하고, 수신 측은 이미 처리했다면 원래 접수 reference를 반환해야 합니다. 시간 초과는 실제 접수되지 않았다는 뜻이 아니라 **접수 확인을 받지 못했다는 뜻**입니다.

## 응답과 제한

| 상태 | 의미 |
| --- | --- |
| 200 GET | `available` 설정 상태 |
| 200 POST | `ok:true`, 확인된 `reference` |
| 400 | 잘못된 필드·JSON·동의·숨김 필드 |
| 403 | origin 불일치·누락 |
| 405 | GET/POST 이외의 메서드 |
| 413 | 요청 본문 초과 |
| 415 | JSON 이외의 본문 |
| 502 | DNS·전송·응답 오류 또는 접수 확인 없음 |
| 503 | API 비활성·설정 미완료 |

- DNS 확인은 2초, HTTPS 전송은 6초 제한입니다. 실제 HTTPS 요청은 시간 초과 시 중단합니다.
- 응답 본문은16KiB 이하로 제한합니다. 리디렉션을 따라가지 않습니다.
- localhost·사설·루프백·링크로컬·예약 주소와 IPv4-mapped IPv6 등을 차단합니다. DNS 결과 중 하나라도 차단 대상이면 전송하지 않습니다. 검증한 DNS 주소를 실제 HTTPS 연결에 고정해 재해석에 의한 목적지 변경을 방지합니다.
- 개인 데이터·비밀 토큰·수신 서버의 오류 응답을 브라우저로 되돌리거나 로그에 남기지 않습니다.
- 이 함수 자체는 데이터베이스·발송 계정·관리자 화면·문의 보관소가 아닙니다. 확인된 수신 시스템 없이는 활성화하지 않습니다.

## 테스트

```sh
node --check api/inquiry.js
node --test _build/inquiry/inquiry.test.cjs
```

미설정·origin·입력 길이·스팸 필드·개인 주소·잘못된 응답·리디렉션·DNS/전송 시간 초과·확정 성공을 모의 검증합니다. 테스트는 DNS 조회나 실제 수신 서버 호출을 하지 않습니다. 운영 전 별도의 승인된 샌드박스 통합 검증이 필요합니다.
