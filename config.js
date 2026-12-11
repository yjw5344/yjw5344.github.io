/**
 * Nature Green Wedding Invitation Configuration
 *
 * 이 파일에서 청첩장의 모든 정보를 수정할 수 있습니다.
 * 이미지는 설정이 필요 없습니다. 아래 폴더에 순번 파일명으로 넣으면 자동 감지됩니다.
 *
 * 이미지 폴더 구조 (파일명 규칙):
 *   images/hero/1.jpg      - 메인 사진 (1장, 필수)
 *   images/gallery/1.jpg, 2.jpg, ... - 갤러리 사진들 (순번, 자동 감지)
 *   images/location/1.jpg  - 약도/지도 이미지 (1장)
 *   images/og/1.jpg        - 카카오톡 공유 썸네일 (1장)
 */

const CONFIG = {
  // ── 초대장 열기 ──
  useCurtain: false,  // 초대장 열기 화면 사용 여부 (true: 사용, false: 바로 본문 표시)

  // ── 메인 (히어로) ──
  groom: {
    name: "유정원",
    firstName: "정원",  // 인사말 혼주 줄에 표시할 이름 (성 제외)
    nameEn: "Groom",
    father: "유용근",
    mother: "임애경",
    fatherDeceased: false,
    motherDeceased: false
  },

  bride: {
    name: "김우영",
    firstName: "우영",  // 인사말 혼주 줄에 표시할 이름 (성 제외)
    nameEn: "Bride",
    father: "김종만",
    mother: "마남숙",
    fatherDeceased: false,
    motherDeceased: false
  },

  wedding: {
    date: "2027-03-07",
    time: "12:10",
    venue: "더파티움 여의도",
    hall: "2층 파티움홀",
    address: "서울특별시 영등포구 은행로 30",
    tel: "02-784-0000",
    mapLinks: {
      kakao: "https://kko.to/B9qaW_Ru0X",
      naver: "https://naver.me/FlBIW5PC",
      // 아이폰 전용: naver.me 링크는 아이폰에서 '네이버 앱'으로 열리므로,
      // 네이버지도 앱에 연결된 주소(m.map.naver.com/launchApp)를 대신 사용 (확인 팝업 없이 지도 앱이 바로 열림)
      // pinId: 네이버 플레이스 장소 번호(더파티움), lat/lng: 좌표
      naverIOS: "https://m.map.naver.com/launchApp/?version=11&menu=location&pinType=site&pinId=1018318622&lat=37.5280281&lng=126.9226506&title=%EB%8D%94%ED%8C%8C%ED%8B%B0%EC%9B%80%20%EC%97%AC%EC%9D%98%EB%8F%84"
    },
    // 약도 아래 교통 안내 (label: 구분, text: 내용)
    transport: [
      { label: "지하철", text: "9호선 국회의사당역 3번 출구(도보 5분)" },
      { label: "셔틀버스", text: "5호선 여의나루역 1번 출구 수시 운행(7분 소요)" },
      { label: "주차", text: "예식장 내 90분 무료, 이후 10분당 1,000원" }
    ]
  },

  // ── 인사말 ──
  // content 백업1 : "제주에서는 '정원'을 '우영'이라 부릅니다\n 서로 다른 이름으로 같은 뜻을 품고 살아온 두 사람이\n이제 하나의 정원을 가꾸려고 합니다.\n\n 두 사람의 우정이\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0 \n \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0영원을 약속하는 오늘,\n 가까이에서 축복해 주시면 감사하겠습니다."
  // content 백업2 : content: "제주에서는 '정원'을 '우영'이라 부릅니다\n 서로 다른 이름으로 같은 뜻을 품고 살아온 두 사람이\n이제 하나의 정원을 가꾸려고 합니다.\n\n 두 사람의 영원을 약속하는 오늘,\n 가까이에서 축복해 주시면 감사하겠습니다."
  greeting: {
    title: "정원 우영 결혼합니다",
    content: "제주에서는 '정원'을 '우영'이라 부릅니다.\n\n 서로 다른 이름으로\n같은 뜻을 품고 살아온 두 사람이\n이제 하나의 정원을 가꾸려고 합니다.\n\n 봄이 오는 길목에 첫 씨앗을 심는 날,\n 저희 정원의 손님이 되어 주세요."

  },
  
  // ── 오시는 길 ──
  // (mapLinks와 캘린더는 location 섹션 내에 포함)

  // ── 마음 전하실 곳 ──
  accounts: {
    groom: [
      { role: "신랑", name: "유정원", bank: "우리은행", number: "1002-645-492696" },
      { role: "아버지", name: "유용근", bank: "우리은행", number: "1002-149-862315" },
      { role: "어머니", name: "임애경", bank: "하나은행", number: "248-910004-17807" }
    ],
    bride: [
      { role: "신부", name: "김우영", bank: "하나은행", number: "1002-859-478599" },
      { role: "아버지", name: "김종만", bank: "기업은행", number: "000-000-000000" },
      { role: "어머니", name: "마남숙", bank: "농협은행", number: "000-000-000000" }
    ]
  },

  // ── 하객 사진·영상 업로드 (하단 고정 버튼) ──
  // 백엔드 설정 방법: apps-script/README.md
  interact: {
    endpoint: "https://script.google.com/macros/s/AKfycbylszZYkT7Mc9SesbNilCvBtMXdoswxwCVwRzB8NbndBOrRz-zIBiGprQ9QCn4P3LB5/exec",  // Apps Script 웹 앱 URL (https://script.google.com/macros/s/.../exec). 비어 있으면 '준비 중' 안내만 표시
    upload: {
      enabled: true,
      maxFileMB: 2048,        // 파일당 최대 크기 (Apps Script의 MAX_FILE_MB와 맞추기)
      maxFiles: 20,           // 한 번에 보낼 수 있는 최대 개수 (더 고르면 앞의 20개만 전송)
      openFrom: ""            // 예: "2026-03-07" → 이 날짜부터 업로드 가능 (빈 문자열이면 항상 가능)
    }
  },

  // ── 링크 공유 시 나타나는 문구 ──
  meta: {
    title: "정원 🍀 우영 결혼합니다",
    description: "2026년 5월 9일, 소중한 분들을 초대합니다."
  }
};
