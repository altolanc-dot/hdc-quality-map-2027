import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB8CS6XJKBAqlSTaOZY1g1Dt3zCVjqMvBE",
  authDomain: "hdc-quality-team.firebaseapp.com",
  projectId: "hdc-quality-team",
  storageBucket: "hdc-quality-team.firebasestorage.app",
  messagingSenderId: "730234114654",
  appId: "1:730234114654:web:1aa11f0f21084254775acf"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db  = getFirestore(app);
const auth = getAuth(app);

const dbGet = async (col, id) => {
  try {
    const snap = await getDoc(doc(db, col, id));
    return snap.exists() ? snap.data() : null;
  } catch(e) { console.error("dbGet error:", e); return null; }
};

const dbSet = async (col, id, data) => {
  try {
    await setDoc(doc(db, col, id), data, { merge: true });
    return true;
  } catch(e) { console.error("dbSet error:", e); return false; }
};

const REQUEST_DATA = {"신성근":"- 현장 점검후 부적합사항 조치관련 현장설명서 개정 및 후속조치\n\n- 욕실장 하자다발 관련 하자발생현장 검수 진행 _ 랩스 협업\n\n- 타겟점검에 대한 신규아이템 발굴 및 체크리스트 반영\n\n- 품질우수현장 인증서 (안전협의)_ 검토\n\n- 품질협의체 진행사항 모니터링 (담당 이정호M)\n\n- 설계 통합 플랫폼(이은주M) _ 천안6단지 파일럿테스트 적극 참여","김효진":"- 초기 업무 프로세스 및 시스템 숙지\n\n- 파트 내 타겟점검 데이터 취합 및 모니터링 지원","박정호":"- 통합 품질데이터 구조도 관련 유관파트와 회의일정 수립 및 진행사항 리뷰\n\n- 데이터 적기제공에 대한 계획안 수립 / 보고\n\n- 창떨림 방지 보강여부를 전수조사 확인","박찬우":"아침 8시~9시 트리거 작동확인","배춘호":"- 레미콘 사전점검 종합보고서. 품질관리 맵 관련 목표 일자 관리","이정호":"- 품질협의체 상정안건 LIST 정리\n\n- 복층유리 아르곤가스 측정기 등 신규장비 / 점검방법 검토\n\n- 타겟점검에 대한 신규아이템 발굴 및 체크리스트 반영\n\n- 광주센테니얼_ 가구 래핑 불량사진 첨부해서 업체 공문 발송\n\n- 욕실장 거울변색 / 지하주차장 천장 단열재 탈락에 대한 품질협의체 안건 상정","한진헌":"","류지수":"","이희윤":"- 품질관련 target 점검 1건 1/4분기 실행","장효린":"- 판결보고 (엘포트, 평촌더샵, DMC센트럴) + 소송리스크 저감을 위한 핵심이행사항 보고","박형건":"- 판결보고 (엘포트, 평촌더샵, DMC센트럴) + 소송리스크 저감을 위한 핵심이행사항 보고","임병근":"- 소송핵심관리 검토용역 체크리스트 보고\n\n- 방화문 소송 ISSUE F/U","조성우":"- 부산서면 / 타일 균열들뜸 하자에 대한 하심위 접수 모니터링\n\n- 손끼임 방지재 관련 병점 시공시 _ 관리사무소와 긴밀협의\n\n- 하자관련 협력회사 처리지연에 대한 제재방안 강구\n\n- 조경직원 충원에 대한 협의진행","정경주":"- 고객센터 피드백 강화방안 수립\n\n- 소송핵심관리 검토 용역 _ 1차 보고서 취합 및 브리핑 준비\n\n- 준공현장 골조 균열 저감을 위한 공용부 점검 강화\n\n- 하자관련 협력회사 처리지연에 대한 제재방안 강구","김성진":"- 원인불명 하자 모니터링\n\n- 하자관련 협력회사 처리지연에 대한 제재방안 강구\n\n- 잔공사 편성 시기 및 집행에 대해 변경관리 UNIT과 협의","이규현":"- 원인불명 하자 모니터링\n\n- CS 업무처리 개선안 보고","박성준":"- 원인불명 하자 처리 프로세스 파일럿 시행안 작성\n\n- 춘천아이파크 스카이 라운지 투어 시 비상조치 및 운영계획 철저 수립\n\n- NCSI, SQ 인증 준비사항 및 심사계획 보고"};
const WORK_DATA = {"신성근":[],"김효진":[],"박정호":[],"박찬우":[],"배춘호":[],"이정호":[],"한진헌":[],"류지수":[],"이희윤":[],"장효린":[],"박형건":[],"임병근":[],"조성우":[],"정경주":[],"김성진":[],"이규현":[],"박성준":[]};

const MEMBERS = {
  QC:{ label:"QC 파트", color:"#4f5ba6", members:[
    { name:"김효진", 전략:50, 업무:50, 개인:0, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:25, 내용:"파트 내 타겟점검 데이터 모니터링 및 운영 지원" },
      { cat:"전략", 과제:"건설 DX 운영 및 전파", 배점:25, 내용:"건설 DX 프로세스 실무 적용 및 피드백 취합" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 지원", 배점:50, 내용:"품질점검 데이터 정리 및 부적합사항 조치율 추적 관리" },
    ]},
    { name:"박정호", 전략:70, 업무:0, 개인:30, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:20, 내용:"건축비구조요소 내진설계 타겟점검 강화 및 교육 실시" },
      { cat:"전략", 과제:"건설 DX (품질데이터 JIT 제공)", 배점:50, 내용:"① 통합 품질 데이터 구축\n② 품질데이터 Just-In-Time 제공" },
      { cat:"개인", 과제:"부적합보고서(NCR) 발행 전산화 관리", 배점:30, 내용:"부적합보고서(NCR) 발행 전산화 관리" },
    ]},
    { name:"박찬우", 전략:70, 업무:30, 개인:0, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:30, 내용:"실무 괴리 항목 발굴을 통한 점검항목 신설 및 품질협의체 안건 발굴" },
      { cat:"전략", 과제:"건설 DX (I-QMS 적용 및 이관)", 배점:40, 내용:"품질점검 I-QMS 적용 및 이관" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감", 배점:30, 내용:"실전 노하우 기반 골조·타일 하자 예방 및 품질 지식 전파" },
    ]},
    { name:"이정호", 전략:40, 업무:20, 개인:40, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:40, 내용:"① 소송·비용으로 확대될 가능성 높은 공종 선별 및 점검시행\n② COP매니저를 활용한 현장 자율 운영 체계 시행" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감", 배점:20, 내용:"골조공사 하자저감을 위한 품질협의체 안건 상정 및 개선안 도출" },
      { cat:"개인", 과제:"품질협의체 개선 운영", 배점:40, 내용:"품질협의체 개선 운영" },
    ]},
    { name:"한진헌", 전략:100, 업무:0, 개인:0, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:50, 내용:"2025년 하자 중 주요 반복하자 12개 항목을 선별하여 타겟점검에 반영" },
      { cat:"전략", 과제:"준공도서 사전검토 (업무체계 개선)", 배점:40, 내용:"점검 시 각 현장의 의견을 수렴한 설계/시공 기준 및 표준상세도 개선안 협의·반영" },
      { cat:"전략", 과제:"건설 DX (I-QMS 이관)", 배점:10, 내용:"I-QMS 기반 보고서 작성, 품질점검 데이터 및 기술자료 전현장 공유" },
    ]},
    { name:"류지수", 전략:100, 업무:0, 개인:0, goals:[
      { cat:"전략", 과제:"전기공종 타겟점검 및 리스크 저감", 배점:50, 내용:"전기공종 고위험 품질항목을 사전 도출하고 타겟점검 및 후속조치 관리" },
      { cat:"전략", 과제:"준공도서 사전검토 (전기·통신·소방)", 배점:30, 내용:"전기·통신·소방전기 준공도서의 적합성을 사전 검토" },
      { cat:"전략", 과제:"건설 DX (전기공종 데이터화)", 배점:20, 내용:"전기공종 점검결과, NCR, VOC, 하자 이슈를 데이터화" },
    ]},
    { name:"이희윤", 전략:60, 업무:0, 개인:40, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:60, 내용:"초기/진행/준공별 공정에 적합한 점검 시행" },
      { cat:"개인", 과제:"품질관리비 표준예산(안) 개정", 배점:20, 내용:"품질관리비 표준예산(안) 개정" },
      { cat:"개인", 과제:"표준 품질관리계획서 개정 및 배포", 배점:20, 내용:"표준 품질관리계획서 개정 및 배포" },
    ]},
    { name:"배춘호", 전략:40, 업무:40, 개인:20, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영", 배점:40, 내용:"각 현장별 주요진행 공정에 대한 중점점검 관리" },
      { cat:"업무", 과제:"BS하자 처리율 개선", 배점:40, 내용:"주요하자 발생항목에 대한 중점관리" },
      { cat:"개인", 과제:"전국 지방 레미콘사 주요 현황 관리", 배점:20, 내용:"전국 지방 레미콘사 주요 현황 관리" },
    ]},
  ]},
  BS:{ label:"BS 파트", color:"#0891b2", members:[
    { name:"김성진", 전략:30, 업무:60, 개인:10, goals:[
      { cat:"전략", 과제:"건설 DX (AI VOC 기반 현장관리)", 배점:30, 내용:"AI VOC 기반 지능형 현장 관리 체계" },
      { cat:"업무", 과제:"BS하자 처리율 개선", 배점:20, 내용:"입주 전 원인불명, 자재건 하자처리율 상승 (10%→30%)" },
      { cat:"업무", 과제:"고객 불만율 관리 (SNS 비대면 응대)", 배점:20, 내용:"정보 전달 방식을 다각화하여 비대면 상시응대 강화" },
      { cat:"업무", 과제:"고객 불만율 관리 (아이파크데이 개편)", 배점:20, 내용:"기존 제공되었던 서비스 항목에 대한 전면 개편" },
      { cat:"개인", 과제:"오픈하우스 및 입주안내 영상 제작", 배점:10, 내용:"오픈하우스 및 입주안내 영상 제작" },
    ]},
    { name:"박성준", 전략:20, 업무:60, 개인:20, goals:[
      { cat:"전략", 과제:"건설 DX (인수인계 자료 관리 개선)", 배점:20, 내용:"인수인계 자료 관리 개선안" },
      { cat:"업무", 과제:"BS하자 처리율 개선", 배점:40, 내용:"입주 전 원인불명, 자재건 하자처리율 상승 (10%→30%)" },
      { cat:"업무", 과제:"고객 불만율 관리 (홈케어·기프트 개편)", 배점:20, 내용:"기존 제공되었던 서비스 항목에 대한 전면 개편" },
      { cat:"개인", 과제:"협력사 선정·평가 방식 개선", 배점:20, 내용:"협력사 선정(입찰) 및 평가 방식 개선" },
    ]},
  ]},
  AS:{ label:"AS 파트", color:"#7c3aed", members:[
    { name:"조성우", 전략:30, 업무:70, 개인:0, goals:[
      { cat:"전략", 과제:"건설 DX (아이클릭 고도화)", 배점:15, 내용:"아이클릭 Data 활용 고도화" },
      { cat:"전략", 과제:"건설 DX (위젯형 대시보드)", 배점:15, 내용:"품질팀 위젯형 업무 대시보드 구축" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (하자보수 절차)", 배점:20, 내용:"센터 전결공사에 대한 하자보수 절차 개선" },
      { cat:"업무", 과제:"고객 불만율 관리 (VOC·해피콜)", 배점:25, 내용:"VOC 및 해피콜 운영 개선" },
      { cat:"업무", 과제:"고객 불만율 관리 (장기 미처리)", 배점:25, 내용:"하자처리 소요일 및 장기 미처리 개선" },
    ]},
    { name:"정경주", 전략:50, 업무:50, 개인:0, goals:[
      { cat:"전략", 과제:"준공도서 사전검토 (소송핵심관리 용역)", 배점:50, 내용:"소송핵심관리검토 용역 개선 및 시행" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (분류체계 표준화)", 배점:25, 내용:"골조 하자 분류체계 표준화 및 시스템 구축" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (균열조사~보수)", 배점:25, 내용:"준공 전후 균열조사~보수 절차 개선" },
    ]},
  ]},
  소송:{ label:"소송 파트", color:"#334155", members:[
    { name:"장효린", 전략:50, 업무:50, 개인:0, goals:[
      { cat:"전략", 과제:"준공도서 사전검토 (소송핵심관리 현장평가)", 배점:25, 내용:"소송핵심관리 용역개선 및 현장 평가안 수립" },
      { cat:"전략", 과제:"건설 DX (하자소송 DB)", 배점:25, 내용:"AI기반의 하자소송 분석 DB화 추진" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (구상권 청구)", 배점:25, 내용:"협력업체 및 보증사 구상권 청구" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (하자저감 대책)", 배점:25, 내용:"골조/타일 하자 저감 대책 수립" },
    ]},
    { name:"박형건", 전략:50, 업무:50, 개인:0, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영 (선제적 중점관리)", 배점:25, 내용:"주요 판결 및 감정 사례 분석을 통한 선제적 중점 관리 리스트 수립" },
      { cat:"전략", 과제:"준공도서 사전검토 (소송대응 협의체)", 배점:25, 내용:"준공(예정포함) 사업지 소송대응 협의체 구성 및 운영" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (판결 Feedback)", 배점:25, 내용:"판결 Feedback 유관팀 개선요청, 협의" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (소송사례 교육)", 배점:25, 내용:"소송사례 교육" },
    ]},
    { name:"임병근", 전략:45, 업무:55, 개인:0, goals:[
      { cat:"전략", 과제:"예측기반의 타겟점검 운영 (점검항목 신설)", 배점:25, 내용:"주요 판결 및 감정 사례 분석을 통한 중점 관리 리스트 수립" },
      { cat:"전략", 과제:"건설 DX (판결금 정량 DB)", 배점:20, 내용:"AI 기반 하자소송 통합 DB 구축 및 항목별 판결금 정량 데이터화" },
      { cat:"업무", 과제:"골조/타일 하자비용 저감 (소송비 분석)", 배점:25, 내용:"골조 타일 공종별 소송 투입비용 분석 및 최소화 방안 수립" },
      { cat:"업무", 과제:"골조 및 타일 소송비 유관부서 Feedback", 배점:30, 내용:"골조 및 타일 공종 소송비 투입 분석 및 유관부서 Feedback" },
    ]},
  ]},
};

const CAT_COLOR = { 전략:"#4f5ba6", 업무:"#3b4482", 개인:"#6b76b8" };
const CAT_BG    = { 전략:"#eef0ff", 업무:"#e6e9f1", 개인:"#e6e9fb" };
const rateColor = r => r>=80?"#4a7c59":r>=50?"#b8860b":r>0?"#c0703a":"#9aa3d0";
const calcRate  = goals => {
  const tot = goals.reduce((s,g)=>s+g.배점,0);
  const done= goals.reduce((s,g)=>s+(g.실적||0),0);
  return tot===0?0:Math.round((done/tot)*100);
};

// ── 2027 목표 정의 (전략/업무/개인 목표를 화면에서 등록 → 담당자 개인 목표에 자동 반영) ──
// 화면 폭(vw)에 연동되는 글자·이미지 크기 (최소~최대 제한)
const fs = (min, vw, max) => `clamp(${min}px, ${vw}vw, ${max}px)`;
const GOALDEFS_PATH = ['settings','goalDefs2027'];
const CAT_ORDER = {전략:0,업무:1,개인:2};
const defsToGroups = (defs, cat) => (defs||[]).filter(d=>d.cat===cat).map(d=>({id:d.id,label:d.title,score:null,desc:d.desc||"",match:t=>t===d.title}));
// 팀원이 자기 페이지에서 목표를 선택(on)하고 팀원 목표(내용)·배점·실적을 입력 → saved[name][defId]
const buildAllData = (defs, saved) => {
  const sortedDefs = [...(defs||[])].sort((a,b)=>(CAT_ORDER[a.cat]??9)-(CAT_ORDER[b.cat]??9));
  const out = {};
  Object.entries(MEMBERS).forEach(([pk,pd])=>{
    out[pk] = pd.members.map(m=>{
      const goals = sortedDefs.filter(d=>saved&&saved[m.name]&&saved[m.name][d.id]&&saved[m.name][d.id].on).map(d=>{
        const sv = saved[m.name][d.id];
        return {cat:d.cat,과제:d.title,desc:d.desc||"",내용:sv.내용||"",배점:Number(sv.배점)||0,gid:d.id,실적:sv.실적||0,비고:sv.비고||"",결과:sv.결과||""};
      });
      const sum = c => goals.filter(g=>g.cat===c).reduce((t,g)=>t+g.배점,0);
      return {...m, goals, 전략:sum("전략"), 업무:sum("업무"), 개인:0};
    });
  });
  return out;
};
const 상태목록 = ["진행중","완료","검토중","보류","취소"];
const 상태색   = {진행중:"#b8860b",완료:"#4a7c59",검토중:"#4f5ba6",보류:"#7c86b8",취소:"#c0703a"};
const 상태배경 = {진행중:"#fef8e7",완료:"#e8f5ed",검토중:"#eef0ff",보류:"#f1f3fb",취소:"#fdf0eb"};
const EMPTY_FORM = {업무:"",요청부서:"",접수일:"",목표일:"",완료일:"",상태:"진행중",리뷰:""};

// 전략/업무 목표 그룹 정의
const RESULT_GROUPS = {
  전략:[
    {label:"예측기반 타겟점검", score:20, desc:"예측기반 타겟점검 운영안 수립 및 타겟점검 시행 100%",         match:t=>t.includes("예측기반")||t.includes("타겟점검")||t.includes("전기공종 타겟")||t.includes("레미콘")},
    {label:"건설 DX",           score:15, desc:"AI 품질관리 시스템 구축 및 통합품질데이터 적기제공",           match:t=>t.includes("건설 DX")||t.includes("I-QMS")},
    {label:"소송핵심관리",      score:10, desc:"소송핵심관리 개선안 수립 및 단지별 검증 / 평가",               match:t=>t.includes("준공도서")||t.includes("소송핵심")||t.includes("소송대응")||t.includes("전기·통신")},
  ],
  업무:[
    {label:"하자비용 저감",   score:20, desc:"골조/타일 하자보수비 저감 (표준단가대비 10% 절감)",                                match:t=>t.includes("골조")||t.includes("타일")},
    {label:"BS 하자 개선",    score:15, desc:"입주초기 R&R 개선, 원인불명 하자 처리 프로세스 구축 (전년대비 30% 저감)",               match:t=>t.includes("BS하자")},
    {label:"고객불만율 관리", score:20, desc:"고객이 체감할 수 있는 서비스 및 장기미처리 개선 (VOC 3% 이하)", match:t=>t.includes("고객")||t.includes("VOC")||t.includes("홈케어")||t.includes("아이파크")||t.includes("SNS")},
  ],
  개인:[{label:"개인 목표", score:null, desc:"", match:()=>true}],
};

// ── 팀원 목표 팝업 (이름 클릭 시, 해당 그룹 목표만) ───────────
function MemberGoalPopup({ memberName, cat, groupLabel, groupMatch, allData, onClose }) {
  const color = cat==="전략"?"#4f5ba6":cat==="업무"?"#4a7c59":"#6b76b8";
  const bgColor = cat==="전략"?"#f1f5fb":cat==="업무"?"#f0faf4":"#f8f9fc";
  const borderColor = cat==="전략"?"#cbd5ea":cat==="업무"?"#c9e0d3":"#e6e9f1";

  // 해당 팀원의 해당 그룹 목표들 수집
  let memberInfo = null;
  let partColor = "#888";
  let partLabel = "";
  Object.entries(MEMBERS).forEach(([pk,pd])=>{
    const found = allData[pk]?.find(m=>m.name===memberName);
    if(found){ memberInfo=found; partColor=pd.color; partLabel=pd.label.replace(" 파트",""); }
  });
  if(!memberInfo) return null;

  const matchedGoals = memberInfo.goals.filter(g=>g.cat===cat && groupMatch(g.과제));
  if(!matchedGoals.length) return null;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:5000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:"#fff",borderRadius:"12px",width:"540px",maxWidth:"94vw",maxHeight:"80vh",display:"flex",flexDirection:"column",boxShadow:"0 12px 40px rgba(0,0,0,0.25)",border:`1px solid ${borderColor}`}} onClick={e=>e.stopPropagation()}>
        {/* 헤더 */}
        <div style={{padding:"14px 20px",background:color,borderRadius:"12px 12px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
            <div>
              <div style={{fontSize:"9px",color:"rgba(255,255,255,0.75)",letterSpacing:"1px",marginBottom:"1px"}}>{cat} 목표 · {groupLabel}</div>
              <div style={{fontSize:"16px",fontWeight:"700",color:"#fff",display:"flex",alignItems:"center",gap:"8px"}}>
                <span style={{fontSize:"10px",fontWeight:"700",color:partColor,background:"rgba(255,255,255,0.9)",padding:"2px 8px",borderRadius:"10px"}}>{partLabel}</span>
                {memberName}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.2)",border:"none",width:"28px",height:"28px",borderRadius:"50%",color:"#fff",cursor:"pointer",fontSize:"16px",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>
        {/* 내용 */}
        <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
          {matchedGoals.map((g,gi)=>{
            const 결과items = (g.결과||"").split("||").filter(s=>s.trim());
            const 비고 = (g.비고||"").trim();
            const pct = g.배점>0?Math.round(((g.실적||0)/g.배점)*100):0;
            return (
              <div key={gi} style={{background:bgColor,border:`1px solid ${borderColor}`,borderLeft:`4px solid ${color}`,borderRadius:"8px",padding:"12px 14px",marginBottom:"10px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"8px"}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:"12px",fontWeight:"700",color:"#1e293b",marginBottom:"3px"}}>{g.과제}</div>
                    <div style={{fontSize:"10px",color:"#64748b",lineHeight:"1.5",whiteSpace:"pre-line"}}>{g.내용}</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0,marginLeft:"12px"}}>
                    <div style={{fontSize:"18px",fontWeight:"900",color:rateColor(pct)}}>{pct}%</div>
                    <div style={{fontSize:"9px",color:"#94a3b8"}}>{g.실적||0}/{g.배점}점</div>
                  </div>
                </div>
                {/* 진행률 바 */}
                <div style={{height:"5px",background:"#e2e8f0",borderRadius:"3px",marginBottom:"8px",overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:rateColor(pct),borderRadius:"3px"}} />
                </div>
                {/* 진행현황 */}
                {비고&&(
                  <div style={{background:"#fff",border:`1px solid ${borderColor}`,borderLeft:`3px solid ${color}60`,borderRadius:"6px",padding:"8px 10px",marginBottom:결과items.length?"8px":"0"}}>
                    <div style={{fontSize:"8px",color:color,fontWeight:"700",marginBottom:"4px"}}>📋 현재 진행현황</div>
                    <div style={{fontSize:"10px",color:"#475569",lineHeight:"1.7",whiteSpace:"pre-line"}}>{비고}</div>
                  </div>
                )}
                {/* 결과물 */}
                {결과items.length>0&&(
                  <div style={{background:"#fff",border:`1px solid ${borderColor}`,borderLeft:`3px solid ${color}`,borderRadius:"6px",padding:"8px 10px"}}>
                    <div style={{fontSize:"8px",color:color,fontWeight:"700",marginBottom:"4px"}}>✅ 결과물(승인본)</div>
                    {결과items.map((r,ri)=>(
                      <div key={ri} style={{display:"flex",gap:"5px",alignItems:"flex-start",marginBottom:ri<결과items.length-1?"3px":"0"}}>
                        <span style={{color:color,fontWeight:"700",fontSize:"10px",flexShrink:0}}>{ri+1}.</span>
                        <span style={{fontSize:"11px",color:"#1e293b",lineHeight:"1.6",fontWeight:"500"}}>{r}</span>
                      </div>
                    ))}
                  </div>
                )}
                {!비고&&!결과items.length&&(
                  <div style={{fontSize:"10px",color:"#94a3b8",textAlign:"center",padding:"8px 0"}}>진행현황 및 결과물 미입력</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── 목표 등록/관리 모달 (전략·업무) — 등록은 목표명·설명만, 담당/배점/팀원목표는 팀원이 개인 화면에서 입력 ──
function GoalDefModal({ initialCat, defs, saveDefs, allData, onClose }) {
  const [cat, setCat]   = useState(initialCat==="업무"?"업무":"전략");
  const [form, setForm] = useState(null);
  const [err, setErr]   = useState("");
  const colorOf = c => c==="전략"?"#4f5ba6":"#2f6b4f";
  const color = colorOf(cat);
  const list = defs.filter(d=>d.cat===cat);
  const inp = {width:"100%",padding:"6px 8px",border:"1px solid #cbd5e1",borderRadius:"5px",fontSize:"12px",color:"#1e293b",background:"#fff",boxSizing:"border-box",fontFamily:"inherit",outline:"none"};
  const allMembers = Object.entries(allData||{}).flatMap(([pk,arr])=>arr.map(m=>({...m,pk})));

  const save = () => {
    const title = form.title.trim();
    if(!title){ setErr("목표명을 입력하세요."); return; }
    if(defs.some(d=>d.title===title && d.id!==form.id)){ setErr("같은 이름의 목표가 이미 있습니다. 다른 이름을 사용하세요."); return; }
    const item = {id:form.id||`g${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`,cat:form.cat,title,desc:form.desc.trim()};
    saveDefs(cur=>form.id?cur.map(d=>d.id===form.id?{...d,...item}:d):[...cur,item]);
    setForm(null); setErr("");
  };
  const remove = d => { if(window.confirm(`"${d.title}" 목표를 삭제할까요?\n팀원 개인 화면에서도 이 목표가 사라집니다.`)) saveDefs(cur=>cur.filter(x=>x.id!==d.id)); };

  const totals = {};
  allMembers.forEach(m=>{ totals[m.name]=m.goals.reduce((t,g)=>t+g.배점,0); });

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:4500,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:"#f8f9fc",borderRadius:"12px",width:"1000px",maxWidth:"96vw",height:"86vh",display:"flex",flexDirection:"column",boxShadow:"0 10px 40px rgba(0,0,0,0.4)",overflow:"hidden"}}>
        <div style={{padding:"13px 20px",background:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
          <div>
            <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1.5px",marginBottom:"2px"}}>2027 품질팀</div>
            <div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>⚙ 목표 등록 · 관리</div>
          </div>
          <button onClick={onClose} style={{background:"#f3f4f8",border:"none",width:"30px",height:"30px",borderRadius:"50%",color:"#1f2540",cursor:"pointer",fontSize:"17px"}}>✕</button>
        </div>
        <div style={{padding:"8px 20px 0",background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",gap:"6px",flexShrink:0}}>
          {["전략","업무"].map(c=>{ const isA=cat===c; return (
            <button key={c} onClick={()=>{ setCat(c); setForm(null); setErr(""); }} style={{padding:"7px 20px",background:isA?colorOf(c):"transparent",border:`1.5px solid ${isA?colorOf(c):"#cbd5e1"}`,borderBottom:"none",borderRadius:"8px 8px 0 0",cursor:"pointer",color:isA?"#fff":"#475569",fontWeight:"700",fontSize:"13px",marginBottom:"-1px"}}>
              {c} 목표 <span style={{fontSize:"10px",marginLeft:"4px",opacity:0.85}}>{defs.filter(d=>d.cat===c).length}</span>
            </button>); })}
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"14px 20px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"10px",gap:"10px"}}>
            <div style={{fontSize:"11px",color:"#4b5580",lineHeight:"1.5"}}>여기서는 <b>목표명과 설명</b>만 등록합니다. 팀원이 각자 페이지에서 목표를 선택하고 팀원 목표·배점을 입력하면 아래에 자동으로 표시됩니다.</div>
            {!form&&<button onClick={()=>{ setErr(""); setForm({cat,title:"",desc:""}); }} style={{padding:"6px 16px",background:color,border:"none",borderRadius:"8px",fontSize:"12px",color:"#fff",cursor:"pointer",fontWeight:"700",flexShrink:0}}>+ {cat} 목표 등록</button>}
          </div>

          {form&&(
            <div style={{background:"#fff",border:`2px solid ${color}`,borderRadius:"10px",padding:"14px 16px",marginBottom:"14px"}}>
              <div style={{fontSize:"12px",fontWeight:"700",color,marginBottom:"10px"}}>{form.id?"✏️ 목표 수정":`📝 ${cat} 목표 등록`}</div>
              <div style={{marginBottom:"8px"}}><div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>목표명 *</div>
                <input autoFocus value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="예: 예측기반 타겟점검" style={inp} /></div>
              <div><div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>목표 설명</div>
                <textarea value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))} rows={3} placeholder="목표의 내용 · 달성 기준" style={{...inp,resize:"vertical",lineHeight:"1.5"}} /></div>
              {err&&<div style={{marginTop:"8px",fontSize:"11px",color:"#dc2626",fontWeight:"600"}}>{err}</div>}
              <div style={{display:"flex",justifyContent:"flex-end",gap:"6px",marginTop:"12px"}}>
                <button onClick={()=>{ setForm(null); setErr(""); }} style={{padding:"6px 16px",background:"#e2e8f0",border:"none",borderRadius:"8px",fontSize:"11px",color:"#475569",cursor:"pointer",fontWeight:"600"}}>취소</button>
                <button onClick={save} style={{padding:"6px 20px",background:color,border:"none",borderRadius:"8px",fontSize:"11px",color:"#fff",cursor:"pointer",fontWeight:"700"}}>{form.id?"수정 저장":"등록"}</button>
              </div>
            </div>
          )}

          {list.length===0&&!form&&<div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>등록된 {cat} 목표가 없습니다. 위의 "+ {cat} 목표 등록"으로 추가하세요.</div>}
          {list.map(d=>{
            const rows = allMembers.flatMap(m=>m.goals.filter(g=>g.gid===d.id).map(g=>({m,g})));
            const ts = rows.reduce((t,r)=>t+r.g.배점,0); const td = rows.reduce((t,r)=>t+(r.g.실적||0),0);
            const rate = ts>0?Math.round(td/ts*100):0;
            return (
            <div key={d.id} style={{background:"#fff",border:"1px solid #dde1f3",borderLeft:`4px solid ${color}`,borderRadius:"8px",padding:"10px 14px",marginBottom:"10px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"3px"}}>
                <span style={{fontSize:"14px",fontWeight:"800",color:"#1b1f4b"}}>{d.title}</span>
                <span style={{fontSize:"10px",color:"#5b6491"}}>담당 {rows.length}명</span>
                {ts>0&&<span style={{fontSize:"10px",fontWeight:"800",color:"#fff",background:color,padding:"1px 8px",borderRadius:"6px"}}>달성 {rate}% ({td}/{ts}점)</span>}
                <div style={{flex:1}} />
                <button onClick={()=>{ setErr(""); setForm({id:d.id,cat:d.cat,title:d.title,desc:d.desc||""}); }} style={{padding:"2px 10px",background:"#f1f5f9",border:"none",borderRadius:"6px",fontSize:"10px",color:"#475569",cursor:"pointer",fontWeight:"600"}}>수정</button>
                <button onClick={()=>remove(d)} style={{padding:"2px 10px",background:"#fff5f5",border:"none",borderRadius:"6px",fontSize:"10px",color:"#ef4444",cursor:"pointer",fontWeight:"600"}}>삭제</button>
              </div>
              {d.desc&&<div style={{fontSize:"11px",color:"#64748b",lineHeight:"1.5",marginBottom:"6px",whiteSpace:"pre-line"}}>{d.desc}</div>}
              {rows.length===0
                ? <div style={{fontSize:"10px",color:"#c0703a"}}>아직 이 목표를 선택한 팀원이 없습니다.</div>
                : <div style={{border:"1px solid #efe5d8",borderRadius:"6px",overflow:"hidden"}}>
                    <div style={{display:"grid",gridTemplateColumns:"90px 1fr 60px 90px",gap:"8px",padding:"4px 10px",background:"#eef0ff",fontSize:"9px",fontWeight:"700",color:"#4b5580"}}><div>담당</div><div>팀원 목표</div><div style={{textAlign:"center"}}>배점</div><div style={{textAlign:"center"}}>실적/달성률</div></div>
                    {rows.map(({m,g})=>{ const pct=g.배점>0?Math.round((g.실적||0)/g.배점*100):0; return (
                      <div key={m.name} style={{display:"grid",gridTemplateColumns:"90px 1fr 60px 90px",gap:"8px",padding:"5px 10px",borderTop:"1px solid #f3ebe0",fontSize:"11px",alignItems:"start"}}>
                        <div style={{fontWeight:"700",color:"#1b1f4b"}}>{m.name} <span style={{fontSize:"9px",color:"#5b6491",fontWeight:"500"}}>{m.pk}</span></div>
                        <div style={{color:g.내용?"#334155":"#cbd5e1",whiteSpace:"pre-line",lineHeight:"1.45"}}>{g.내용||"(팀원 목표 미입력)"}</div>
                        <div style={{textAlign:"center",fontWeight:"700",color:"#1b1f4b"}}>{g.배점}</div>
                        <div style={{textAlign:"center",color:"#475569"}}>{g.실적||0} / <b style={{color:rateColor(pct)}}>{pct}%</b></div>
                      </div>); })}
                  </div>}
            </div>); })}
        </div>
        <div style={{padding:"8px 20px 10px",borderTop:"1px solid #dde1f3",background:"#fff",flexShrink:0}}>
          <div style={{fontSize:"10px",fontWeight:"700",color:"#4b5580",marginBottom:"4px"}}>팀원별 배점 합계 (전략+업무, 기준 100점)</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:"4px"}}>
            {allMembers.map(m=>{ const t=totals[m.name]||0; const ok=t===100; return (
              <span key={m.name} style={{fontSize:"10px",padding:"1px 8px",borderRadius:"10px",border:`1px solid ${ok?"#86efac":t===0?"#e2e8f0":"#fdba74"}`,background:ok?"#f1f7f3":t===0?"#f8fafc":"#fff7ed",color:ok?"#2f6b4f":t===0?"#94a3b8":"#c2410c",fontWeight:"600"}}>{m.name} {t}{ok?" ✓":""}</span>); })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── ResultModal (그룹 리스트 스타일) ──────────────────────────
function ResultModal({ cat, allData, onClose, initialGroup=0, groups=[], onManage }) {
  const color  = cat==="전략"?"#4f5ba6":cat==="업무"?"#2f6b4f":"#4f5ba6";
  const bgTop  = cat==="전략"?"#1e40af":cat==="업무"?"#14532d":"#2f3764";

  const [activeGroup, setActiveGroup] = useState(Math.max(0,Math.min(initialGroup, groups.length-1)));
  const [viewMode, setViewMode]       = useState("결과물");
  const [memberPopup, setMemberPopup] = useState(null);
  const [mergedGroups, setMergedGroups] = useState({});
  const [selected, setSelected]         = useState(new Set());

  const gi       = activeGroup;
  const groupKey = `${cat}_${groups[gi]?.id||gi}`;

  // Firebase에서 그룹 데이터 로드
  useEffect(()=>{
    dbGet('merged2027', cat).then(d=>{
      if(d) setMergedGroups(d);
    });
  },[cat]);

  // Firebase에 그룹 저장
  const saveMerged = (newMG) => {
    setMergedGroups(newMG);
    dbSet('merged2027', cat, newMG);
  };

  // ── 결과물 카드 빌드 (팀원×결과물항목 단위) ──
  const buildResultCards = (gIdx) => {
    const cards = [];
    const gObj  = groups[gIdx];
    if(!gObj) return cards;
    Object.entries(MEMBERS).forEach(([pk,pd])=>{
      (allData[pk]||[]).forEach(m=>{
        m.goals.filter(g=>g.cat===cat&&gObj.match(g.과제)&&g.배점>0).forEach(g=>{
          const items=(g.결과||"").split("||").filter(s=>s.trim());
          items.forEach((item,ii)=>{
            cards.push({
              id:`${m.name}__${g.과제}__${ii}`,
              name:m.name, part:pd.label.replace(" 파트",""), partColor:pd.color,
              과제:g.과제, item,
              pct:g.배점>0?Math.round(((g.실적||0)/g.배점)*100):0,
            });
          });
        });
      });
    });
    return cards;
  };

  // ── 진행현황 빌드 ──
  const buildProgressList = (gIdx) => {
    const list = [];
    const gObj = groups[gIdx];
    if(!gObj) return list;
    Object.entries(MEMBERS).forEach(([pk,pd])=>{
      (allData[pk]||[]).forEach(m=>{
        const rows = m.goals.filter(g=>g.cat===cat&&gObj.match(g.과제)&&(g.비고||"").trim());
        if(!rows.length) return;
        list.push({name:m.name,part:pd.label.replace(" 파트",""),partColor:pd.color,rows});
      });
    });
    return list;
  };

  const resultCards  = buildResultCards(gi);
  const progressList = buildProgressList(gi);

  const curMerged = mergedGroups[groupKey] || []; // [{ids:[...]}]
  const mergedIds = new Set(curMerged.flatMap(g=>g.ids));
  const soloCards = resultCards.filter(c=>!mergedIds.has(c.id));

  const toggleSelect = id => setSelected(prev=>{ const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n; });
  const clearSelect  = () => setSelected(new Set());

  // 새 그룹 생성
  const doMerge = () => {
    if(selected.size<2) return;
    const newMG = {...mergedGroups,[groupKey]:[...(mergedGroups[groupKey]||[]),{ids:[...selected],title:""}]};
    saveMerged(newMG);
    clearSelect();
  };

  // 그룹에 카드 추가 (선택된 카드)
  const addToMerged = (mIdx) => {
    const toAdd = [...selected].filter(id=>soloCards.find(c=>c.id===id));
    if(!toAdd.length) return;
    const newMG = {...mergedGroups,[groupKey]:(mergedGroups[groupKey]||[]).map((g,i)=>i===mIdx?{...g,ids:[...g.ids,...toAdd]}:g)};
    saveMerged(newMG);
    clearSelect();
  };

  // 미그룹 카드 개별 추가 (선택 없이 직접)
  const addCardToMerged = (mIdx, cardId) => {
    const newMG = {...mergedGroups,[groupKey]:(mergedGroups[groupKey]||[]).map((g,i)=>i===mIdx?{...g,ids:[...g.ids,cardId]}:g)};
    saveMerged(newMG);
  };

  // 그룹에서 카드 한 개 제거
  const removeFromMerged = (mIdx, cardId) => {
    const newMG = {...mergedGroups,[groupKey]:(mergedGroups[groupKey]||[]).map((g,i)=>{
      if(i!==mIdx) return g;
      return {...g,ids:g.ids.filter(id=>id!==cardId)};
    }).filter(g=>g.ids.length>0)};
    saveMerged(newMG);
  };

  // 그룹 전체 해제
  const unmerge = mIdx => {
    const arr=[...(mergedGroups[groupKey]||[])]; arr.splice(mIdx,1);
    saveMerged({...mergedGroups,[groupKey]:arr});
  };

  // 그룹 제목 변경
  const updateTitle = (mIdx, title) => {
    const newMG = {...mergedGroups,[groupKey]:(mergedGroups[groupKey]||[]).map((g,i)=>i===mIdx?{...g,title}:g)};
    saveMerged(newMG);
  };

  // 그룹 순서 이동
  const moveGroup = (mIdx, dir) => {
    const arr=[...(mergedGroups[groupKey]||[])];
    const newIdx = mIdx+dir;
    if(newIdx<0||newIdx>=arr.length) return;
    [arr[mIdx],arr[newIdx]]=[arr[newIdx],arr[mIdx]];
    saveMerged({...mergedGroups,[groupKey]:arr});
  };

  // 탭별 결과물 있는 팀원 수
  const memberCntFor = (gIdx) => [...new Set(buildResultCards(gIdx).map(c=>c.name))].length;

  const MemberTag = ({name, part, partColor}) => (
    <>
      <span style={{fontSize:"9px",fontWeight:"700",color:partColor,background:partColor+"20",padding:"2px 7px",borderRadius:"10px",border:`1px solid ${partColor}40`}}>{part}</span>
      <button onClick={e=>{e.stopPropagation();setMemberPopup(name);}}
        style={{fontSize:"11px",fontWeight:"700",color:"#1e293b",background:"none",border:"none",cursor:"pointer",padding:"0 2px",textDecoration:"underline",textDecorationColor:"#cbd5e1"}}>
        {name}
      </button>
    </>
  );

  // ── 그룹 박스 ──
  const MergedBox = ({mIdx, ids, title=""}) => {
    const cards = ids.map(id=>resultCards.find(c=>c.id===id)).filter(Boolean);
    if(!cards.length) return null;
    const uniqueMembers = [...new Map(cards.map(c=>[c.name,c])).values()];
    const [editingTitle, setEditingTitle] = useState(false);
    const [titleDraft, setTitleDraft]     = useState(title||"");
    const totalGroups = (mergedGroups[groupKey]||[]).length;

    return (
      <div style={{background:"#f9faff",border:`1.5px solid #d3d8e5`,borderLeft:`4px solid ${color}`,borderRadius:"10px",padding:"11px 14px",marginBottom:"10px"}}>
        {/* 헤더 행 */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"8px",flexWrap:"wrap",gap:"5px"}}>
          <div style={{display:"flex",alignItems:"center",gap:"5px",flexWrap:"wrap",flex:1,minWidth:0}}>
            {/* 순서 이동 버튼 */}
            <div style={{display:"flex",flexDirection:"column",gap:"1px",flexShrink:0}}>
              <button onClick={e=>{e.stopPropagation();moveGroup(mIdx,-1);}} disabled={mIdx===0}
                style={{background:mIdx===0?"#f1f5f9":"#e2e8f0",border:"none",borderRadius:"3px",cursor:mIdx===0?"default":"pointer",color:mIdx===0?"#cbd5e1":"#64748b",fontSize:"9px",padding:"1px 4px",lineHeight:1}}>▲</button>
              <button onClick={e=>{e.stopPropagation();moveGroup(mIdx,1);}} disabled={mIdx===totalGroups-1}
                style={{background:mIdx===totalGroups-1?"#f1f5f9":"#e2e8f0",border:"none",borderRadius:"3px",cursor:mIdx===totalGroups-1?"default":"pointer",color:mIdx===totalGroups-1?"#cbd5e1":"#64748b",fontSize:"9px",padding:"1px 4px",lineHeight:1}}>▼</button>
            </div>
            {/* 제목 (편집 가능) */}
            {editingTitle
              ? <input autoFocus value={titleDraft} onChange={e=>setTitleDraft(e.target.value)}
                  onBlur={()=>{ updateTitle(mIdx,titleDraft); setEditingTitle(false); }}
                  onKeyDown={e=>{ if(e.key==="Enter"){ updateTitle(mIdx,titleDraft); setEditingTitle(false); } if(e.key==="Escape") setEditingTitle(false); }}
                  onClick={e=>e.stopPropagation()}
                  style={{fontSize:"12px",fontWeight:"700",color:"#1e293b",border:`1.5px solid ${color}`,borderRadius:"6px",padding:"2px 8px",outline:"none",minWidth:"160px",background:"#fff"}} />
              : <button onClick={e=>{e.stopPropagation();setTitleDraft(title||"");setEditingTitle(true);}}
                  style={{fontSize:"12px",fontWeight:"700",color:title?"#1e293b":"#94a3b8",background:"none",border:"none",cursor:"pointer",padding:"2px 6px",borderRadius:"6px",textAlign:"left"}}>
                  {title||`그룹 ${mIdx+1} (클릭하여 그룹명 입력)`}
                </button>
            }
            {/* 팀원 태그 */}
            {uniqueMembers.map((c,i)=>(
              <span key={i} style={{display:"inline-flex",alignItems:"center",gap:"3px"}}>
                <MemberTag name={c.name} part={c.part} partColor={c.partColor} />
              </span>
            ))}
          </div>
          <div style={{display:"flex",gap:"5px",flexShrink:0}}>
            {selected.size>0&&[...selected].some(id=>soloCards.find(c=>c.id===id))&&(
              <button onClick={e=>{e.stopPropagation();addToMerged(mIdx);}}
                style={{padding:"2px 9px",background:"#f1f5fb",border:`1px solid ${color}`,borderRadius:"6px",fontSize:"9px",color:color,cursor:"pointer",fontWeight:"600"}}>+ 선택 추가</button>
            )}
            <button onClick={e=>{e.stopPropagation();unmerge(mIdx);}}
              style={{padding:"2px 9px",background:"#fee2e2",border:"none",borderRadius:"6px",fontSize:"9px",color:"#dc2626",cursor:"pointer",fontWeight:"600"}}>그룹 해제</button>
          </div>
        </div>
        {/* 결과물 번호 리스트 */}
        <div style={{paddingLeft:"2px"}}>
          {cards.map((c,ci)=>(
            <div key={ci} style={{display:"flex",alignItems:"flex-start",gap:"7px",marginBottom:ci<cards.length-1?"6px":"0"}}>
              <span style={{fontSize:"11px",fontWeight:"800",color:color,flexShrink:0,minWidth:"18px"}}>{ci+1}.</span>
              <span style={{fontSize:"12px",color:"#1e293b",lineHeight:"1.6",flex:1}}>{c.item}</span>
              <div style={{display:"flex",alignItems:"center",gap:"4px",flexShrink:0}}>
                <span style={{fontSize:"8px",fontWeight:"700",color:c.partColor,background:c.partColor+"15",padding:"1px 5px",borderRadius:"5px"}}>{c.name}</span>
                <button onClick={e=>{e.stopPropagation();removeFromMerged(mIdx,c.id);}}
                  style={{background:"none",border:"none",color:"#94a3b8",cursor:"pointer",fontSize:"12px",padding:"0 1px",lineHeight:1}}>✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── 독립 카드 ──
  const SoloCard = ({card}) => {
    const isSel = selected.has(card.id);
    const [showAdd, setShowAdd] = useState(false);
    return (
      <div style={{background:isSel?"#f1f5fb":"#fff",border:`1.5px solid ${isSel?color:"#e2e8f0"}`,borderLeft:`4px solid ${isSel?color:card.partColor}`,borderRadius:"8px",padding:"9px 12px",marginBottom:"6px",transition:"all 0.12s"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"4px"}}>
          <div onClick={e=>{e.stopPropagation();toggleSelect(card.id);}} style={{display:"flex",alignItems:"center",gap:"5px",cursor:"pointer",flex:1}}>
            <MemberTag name={card.name} part={card.part} partColor={card.partColor} />
            <span style={{fontSize:"9px",color:"#94a3b8",marginLeft:"2px"}}>{card.과제}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"6px"}}>
            <span style={{fontSize:"9px",fontWeight:"700",color:rateColor(card.pct),background:rateColor(card.pct)+"15",padding:"1px 6px",borderRadius:"5px"}}>{card.pct}%</span>
            {/* 그룹에 추가 버튼 */}
            {curMerged.length>0&&(
              <div style={{position:"relative"}}>
                <button onClick={e=>{e.stopPropagation();setShowAdd(v=>!v);}}
                  style={{padding:"1px 7px",background:"#f0f9ff",border:`1px solid ${color}`,borderRadius:"6px",fontSize:"9px",color:color,cursor:"pointer",fontWeight:"600"}}>+ 그룹추가</button>
                {showAdd&&(
                  <div onClick={e=>e.stopPropagation()} style={{position:"absolute",right:0,top:"22px",background:"#fff",border:"1px solid #e2e8f0",borderRadius:"8px",boxShadow:"0 4px 12px rgba(0,0,0,0.15)",zIndex:100,minWidth:"150px",padding:"4px"}}>
                    {curMerged.map((g,mIdx)=>{
                      const t=g.title||`그룹 ${mIdx+1}`;
                      return (
                        <button key={mIdx} onClick={e=>{e.stopPropagation();addCardToMerged(mIdx,card.id);setShowAdd(false);}}
                          style={{display:"block",width:"100%",padding:"5px 10px",background:"none",border:"none",cursor:"pointer",fontSize:"11px",color:"#334155",textAlign:"left",borderRadius:"5px",fontWeight:"500"}}
                          onMouseEnter={e=>e.currentTarget.style.background="#f0f9ff"}
                          onMouseLeave={e=>e.currentTarget.style.background="none"}>
                          {t}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            <span onClick={e=>{e.stopPropagation();toggleSelect(card.id);}} style={{width:"15px",height:"15px",border:`2px solid ${isSel?color:"#cbd5e1"}`,borderRadius:"3px",background:isSel?color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,cursor:"pointer"}}>
              {isSel&&<span style={{color:"#fff",fontSize:"9px",lineHeight:1}}>✓</span>}
            </span>
          </div>
        </div>
        <div onClick={e=>{e.stopPropagation();toggleSelect(card.id);}} style={{fontSize:"12px",color:"#1e293b",lineHeight:"1.6",paddingLeft:"2px",cursor:"pointer"}}>{card.item}</div>
      </div>
    );
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:"#f8fafc",borderRadius:"14px",width:"680px",maxWidth:"96vw",maxHeight:"90vh",display:"flex",flexDirection:"column",boxShadow:"0 16px 48px rgba(0,0,0,0.3)"}} onClick={e=>e.stopPropagation()}>

        {/* 헤더 */}
        <div style={{padding:"13px 20px",background:"#fff",borderRadius:"14px 14px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1.5px",marginBottom:"2px"}}>2027 품질팀</div>
            <div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>
              <span style={{background:"#f3f4f8",padding:"1px 9px",borderRadius:"8px",marginRight:"8px",fontSize:"10px"}}>{cat}</span>
              목표 진행현황 & 결과물
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
            {onManage&&<button onClick={onManage} style={{padding:"5px 12px",background:"#f3f4f8",border:"1px solid #e3e6ee",borderRadius:"14px",color:"#1f2540",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>⚙ 목표 등록·관리</button>}
            <button onClick={onClose} style={{background:"#f3f4f8",border:"none",width:"30px",height:"30px",borderRadius:"50%",color:"#1f2540",cursor:"pointer",fontSize:"17px",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
          </div>
        </div>
        {groups.length===0&&<div style={{padding:"22px 20px",background:"#fff",borderBottom:"1px solid #e2e8f0",fontSize:"12px",color:"#5b6491",textAlign:"center"}}>등록된 {cat} 목표가 없습니다. 오른쪽 위 <b>⚙ 목표 등록·관리</b>에서 목표를 등록하세요.</div>}

        {/* 그룹 탭 */}
        <div style={{padding:"8px 20px 0",background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",gap:"5px",flexWrap:"wrap"}}>
          {groups.map((g,i)=>{
            const isA=activeGroup===i;
            const mCnt=memberCntFor(i);
            return (
              <button key={i} onClick={e=>{e.stopPropagation();setActiveGroup(i);clearSelect();}}
                style={{display:"flex",alignItems:"center",gap:"5px",padding:"6px 14px",background:isA?color:"transparent",border:`1.5px solid ${isA?color:"#cbd5e1"}`,borderBottom:"none",borderRadius:"7px 7px 0 0",cursor:"pointer",color:isA?"#fff":"#475569",fontWeight:"600",fontSize:"12px",marginBottom:"-1px"}}>
                {g.label}
                <span style={{background:isA?"rgba(255,255,255,0.3)":color+"20",color:isA?"#fff":color,fontSize:"9px",fontWeight:"800",padding:"1px 6px",borderRadius:"8px"}}>{mCnt}명</span>
              </button>
            );
          })}
        </div>

        {/* 목표 설명 바 */}
        {groups[gi]?.desc&&(
          <div style={{padding:"7px 20px",background:`${color}08`,borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",gap:"8px"}}>
            {groups[gi]?.score&&<span style={{fontSize:"10px",fontWeight:"800",color:"#fff",background:color,padding:"2px 8px",borderRadius:"6px",flexShrink:0}}>{groups[gi].score}점</span>}
            <span style={{fontSize:"11px",color:"#334155",fontWeight:"500"}}>{groups[gi].desc}</span>
          </div>
        )}

        {/* 서브 탭 + 그룹 컨트롤 */}
        <div style={{padding:"8px 20px",background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"8px"}}>
          <div style={{display:"flex",gap:"3px",background:"#f1f5f9",borderRadius:"8px",padding:"3px"}}>
            {[{key:"결과물",icon:"✅",cnt:resultCards.length},{key:"진행현황",icon:"📋",cnt:progressList.length}].map(({key,icon,cnt})=>(
              <button key={key} onClick={()=>{ setViewMode(key); clearSelect(); }}
                style={{padding:"4px 13px",background:viewMode===key?"#fff":"transparent",border:"none",borderRadius:"6px",cursor:"pointer",fontSize:"11px",fontWeight:viewMode===key?"700":"400",color:viewMode===key?color:"#64748b",boxShadow:viewMode===key?"0 1px 3px rgba(0,0,0,0.1)":"none"}}>
                {icon} {key} <span style={{fontSize:"10px",fontWeight:"800",color:viewMode===key?color:"#94a3b8"}}>{cnt}</span>
              </button>
            ))}
          </div>
          {viewMode==="결과물"&&(
            <div style={{display:"flex",alignItems:"center",gap:"7px"}}>
              {selected.size>=2
                ? <button onClick={e=>{e.stopPropagation();doMerge();}}
                    style={{padding:"4px 14px",background:color,border:"none",borderRadius:"8px",fontSize:"11px",color:"#fff",cursor:"pointer",fontWeight:"700"}}>✂ {selected.size}개 그룹</button>
                : <span style={{fontSize:"10px",color:"#94a3b8"}}>{selected.size===1?"하나 더 선택하면 그룹 가능":"카드 클릭 → 선택 → 그룹"}</span>
              }
              {selected.size>0&&<button onClick={clearSelect} style={{padding:"3px 9px",background:"#f1f5f9",border:"none",borderRadius:"6px",fontSize:"10px",color:"#64748b",cursor:"pointer"}}>선택 해제</button>}
            </div>
          )}
        </div>

        {/* 본문 */}
        <div style={{flex:1,overflowY:"auto",padding:"12px 20px"}}>

          {viewMode==="결과물"&&(
            <>
              {resultCards.length===0
                ? <div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>결과물(승인본)이 등록된 팀원이 없습니다</div>
                : <>
                    {/* 그룹 박스들 */}
                    {curMerged.map((g,mIdx)=>(
                      <MergedBox key={mIdx} mIdx={mIdx} ids={g.ids} title={g.title||""} />
                    ))}
                    {/* 독립 카드 */}
                    {soloCards.length>0&&(
                      <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
                        {soloCards.map((c,ci)=><SoloCard key={ci} card={c} />)}
                      </div>
                    )}
                    {soloCards.length===0&&curMerged.length>0&&(
                      <div style={{textAlign:"center",color:"#4a7c59",fontSize:"11px",padding:"14px 0",fontWeight:"600"}}>✓ 모든 결과물이 그룹으로 정리되었습니다</div>
                    )}
                  </>
              }
            </>
          )}

          {viewMode==="진행현황"&&(
            <>
              {progressList.length===0
                ? <div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>진행현황이 입력된 팀원이 없습니다</div>
                : progressList.map((m,mi)=>(
                    <div key={mi} style={{background:"#fff",border:"1px solid #e2e8f0",borderLeft:`4px solid ${m.partColor}`,borderRadius:"8px",padding:"11px 13px",marginBottom:"9px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"9px"}}>
                        <MemberTag name={m.name} part={m.part} partColor={m.partColor} />
                        <div style={{marginLeft:"auto",display:"flex",gap:"4px"}}>
                          {m.rows.map((r,ri)=>{
                            const pct=r.배점>0?Math.round(((r.실적||0)/r.배점)*100):0;
                            return <span key={ri} style={{fontSize:"9px",fontWeight:"700",color:rateColor(pct),background:rateColor(pct)+"15",padding:"1px 6px",borderRadius:"5px"}}>{pct}%</span>;
                          })}
                        </div>
                      </div>
                      {m.rows.map((r,ri)=>(
                        <div key={ri} style={{background:"#f8fafc",border:"1px solid #e9f0fa",borderLeft:`3px solid ${color}60`,borderRadius:"6px",padding:"7px 10px",marginBottom:ri<m.rows.length-1?"6px":"0"}}>
                          <div style={{fontSize:"9px",color:color,fontWeight:"700",marginBottom:"3px"}}>📋 {r.과제}</div>
                          <div style={{fontSize:"10px",color:"#475569",lineHeight:"1.7",whiteSpace:"pre-line"}}>{(r.비고||"").trim()}</div>
                        </div>
                      ))}
                    </div>
                  ))
              }
            </>
          )}
        </div>
      </div>

      {memberPopup&&(
        <MemberGoalPopup memberName={memberPopup} cat={cat} groupLabel={groups[gi]?.label||""} groupMatch={groups[gi]?.match||(()=>true)} allData={allData} onClose={e=>{e&&e.stopPropagation();setMemberPopup(null);}} />
      )}
    </div>
  );
}

// ── ResultEditor ───────────────────────────────────────────────
function ResultEditor({ gi, 결과, update }) {
  const [items, setItems] = useState(()=>(결과||"").split("||").filter(Boolean));
  const prevRef = useRef(결과);
  useEffect(()=>{ if(prevRef.current!==결과){ prevRef.current=결과; setItems((결과||"").split("||").filter(Boolean)); } },[결과]);
  const commit = arr => { const cleaned=arr.filter(s=>s.trim()); setItems(cleaned); prevRef.current=cleaned.join("||"); update(gi,"결과",cleaned.join("||")); };
  const updItem= (ii,val)=>{ const arr=[...items]; arr[ii]=val; setItems(arr); }; // 타이핑 중엔 로컬 state만 변경 (부모 리렌더 방지)
  return (
    <div style={{marginTop:"5px"}}>
      <div style={{marginBottom:"3px"}}><span style={{background:"#2f6b4f",color:"#fff",padding:"1px 6px",borderRadius:"4px",fontSize:"8px",fontWeight:"700"}}>결과물(승인본)</span></div>
      {items.map((item,ii)=>(
        <div key={ii} style={{display:"flex",gap:"4px",marginBottom:"4px",alignItems:"center"}}>
          <input value={item} onChange={e=>updItem(ii,e.target.value)} onBlur={()=>commit(items)} onKeyDown={e=>{ if(e.key==="Enter") commit(items); }} style={{flex:1,background:"#f1f7f3",border:"1px solid #86efac",borderLeft:"3px solid #2f6b4f",borderRadius:"3px",color:"#14532d",fontWeight:"500",padding:"4px 6px",fontSize:"10px",fontFamily:"inherit",outline:"none"}} />
          <button type="button" onPointerDown={e=>{ e.stopPropagation(); e.preventDefault(); const arr=[...items]; arr.splice(ii,1); commit(arr); }} style={{background:"none",border:"none",color:"#c0703a",cursor:"pointer",fontSize:"14px",padding:"0 4px"}}>✕</button>
        </div>
      ))}
      <button type="button" onPointerDown={e=>{ e.stopPropagation(); e.preventDefault(); setItems([...items,""]); }} style={{fontSize:"9px",padding:"4px 10px",background:"#f1f7f3",border:"1px dashed #86efac",borderRadius:"4px",color:"#2f6b4f",cursor:"pointer",marginTop:"2px",display:"block"}}>+ 결과물 추가</button>
    </div>
  );
}

// ── DetailModal ────────────────────────────────────────────────
function DetailModal({ task:t, taskIdx, partColor, onClose, onChangeStatus, onAddLog }) {
  const [logMemo, setLogMemo] = useState("");
  const bc=상태색[t.상태]||"#5b6491"; const bg=상태배경[t.상태]||"#e6e9fb";
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(59,26,10,0.45)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:"#f8f9fc",borderRadius:"10px",width:"520px",maxWidth:"92vw",maxHeight:"82vh",display:"flex",flexDirection:"column",boxShadow:"0 8px 32px rgba(91,51,23,0.28)"}} onClick={e=>e.stopPropagation()}>
        <div style={{padding:"16px 20px",borderBottom:"1px solid #dfe3ec",background:"#e6e9fb",borderRadius:"10px 10px 0 0",display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div style={{flex:1,marginRight:"10px"}}>
            <div style={{fontSize:"14px",fontWeight:"700",color:"#1b1f4b",marginBottom:"7px",lineHeight:"1.5"}}>{t.업무}</div>
            <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
              {t.요청부서&&<span style={{fontSize:"9px",background:"#e6e9f1",color:"#4f5ba6",padding:"2px 7px",borderRadius:"8px"}}>{t.요청부서}</span>}
              {t.접수일&&<span style={{fontSize:"9px",color:"#7c86b8"}}>접수 {t.접수일}</span>}
              {t.목표일&&<span style={{fontSize:"9px",color:"#7c86b8"}}>목표 {t.목표일}</span>}
              {t.완료일&&<span style={{fontSize:"9px",color:"#4a7c59"}}>완료 {t.완료일}</span>}
              <span style={{fontSize:"9px",fontWeight:"700",color:bc,background:bg,padding:"2px 7px",borderRadius:"8px"}}>{t.상태}</span>
            </div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#7c86b8",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:"10px 20px",borderBottom:"1px solid #e3e6f8",background:"#fff8f2",display:"flex",alignItems:"center",gap:"8px",flexWrap:"wrap"}}>
          <span style={{fontSize:"10px",color:"#5b6491",fontWeight:"600"}}>상태 변경</span>
          {상태목록.map(s=>(
            <button key={s} onClick={()=>onChangeStatus(taskIdx,s)} style={{padding:"3px 10px",border:"none",borderRadius:"10px",cursor:"pointer",fontSize:"10px",fontWeight:t.상태===s?"700":"400",background:t.상태===s?(상태색[s]||"#5b6491"):(상태배경[s]||"#e6e9fb"),color:t.상태===s?"#fff":(상태색[s]||"#5b6491"),outline:t.상태===s?`2px solid ${상태색[s]||"#5b6491"}`:"none"}}>{s}</button>
          ))}
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
          <div style={{fontSize:"10px",color:"#4f5ba6",fontWeight:"700",marginBottom:"12px"}}>진행 이력 {(t.이력||[]).length>0?`(${(t.이력||[]).length}건)`:""}</div>
          {(!t.이력||t.이력.length===0)&&<div style={{fontSize:"11px",color:"#d3d8e5",textAlign:"center",padding:"24px 0"}}>아직 이력이 없습니다.</div>}
          {(t.이력||[]).map((log,li)=>{
            const dotColor=log.변경후상태==="완료"?"#4a7c59":log.변경후상태==="진행중"?"#b8860b":상태색[log.변경후상태]||"#4f5ba6";
            const isLast=li===(t.이력||[]).length-1;
            return (
              <div key={li} style={{display:"flex",gap:"12px",marginBottom:"10px"}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0,width:"10px"}}>
                  <div style={{width:"10px",height:"10px",borderRadius:"50%",background:dotColor,marginTop:"4px"}} />
                  {!isLast&&<div style={{width:"2px",flex:1,background:"#dfe3ec",marginTop:"3px"}} />}
                </div>
                <div style={{flex:1,background:"#ffffff",border:"1px solid #e3e6f8",borderRadius:"6px",padding:"9px 12px",marginBottom:"2px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"4px",flexWrap:"wrap",gap:"4px"}}>
                    <div style={{display:"flex",gap:"5px",alignItems:"center"}}>
                      {log.변경전상태&&log.변경전상태!==log.변경후상태&&<><span style={{fontSize:"9px",fontWeight:"700",color:상태색[log.변경전상태]||"#5b6491",background:상태배경[log.변경전상태]||"#e6e9fb",padding:"1px 7px",borderRadius:"6px"}}>{log.변경전상태}</span><span style={{fontSize:"10px",color:"#7c86b8"}}>→</span></>}
                      <span style={{fontSize:"9px",fontWeight:"700",color:상태색[log.변경후상태]||"#5b6491",background:상태배경[log.변경후상태]||"#e6e9fb",padding:"1px 7px",borderRadius:"6px"}}>{log.변경후상태||"등록"}</span>
                    </div>
                    <span style={{fontSize:"9px",color:"#b0907a"}}>{log.시각}</span>
                  </div>
                  {log.메모&&<div style={{fontSize:"11px",color:"#5a3e28",lineHeight:"1.6"}}>{log.메모}</div>}
                </div>
              </div>
            );
          })}
          <div style={{marginTop:"14px",background:"#eef0ff",border:"1px solid #d3d8e5",borderRadius:"7px",padding:"12px 14px"}}>
            <div style={{fontSize:"10px",color:"#4f5ba6",fontWeight:"700",marginBottom:"7px"}}>+ 이력 메모 추가</div>
            <textarea value={logMemo} onChange={e=>setLogMemo(e.target.value)} placeholder="진행 상황, 특이사항, 협의 내용 등" rows={3}
              style={{width:"100%",padding:"7px 9px",border:"1px solid #d3d8e5",borderRadius:"5px",fontSize:"11px",color:"#1b1f4b",background:"#fff",resize:"vertical",boxSizing:"border-box",fontFamily:"inherit",outline:"none",lineHeight:"1.6"}} />
            <div style={{display:"flex",justifyContent:"flex-end",marginTop:"7px"}}>
              <button onClick={()=>{ if(logMemo.trim()){ onAddLog(taskIdx,logMemo); setLogMemo(""); } }}
                style={{padding:"5px 16px",background:logMemo.trim()?partColor:"#d3d8e5",border:"none",borderRadius:"10px",fontSize:"11px",color:"#fff",cursor:logMemo.trim()?"pointer":"default",fontWeight:"700"}}>메모 저장</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 공지사항 팝업 ──────────────────────────────────────────────
function NoticeModal({ onClose }) {
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]   = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(()=>{ dbGet('notice','main').then(d=>{ if(d?.text) setNotice(d.text); setLoaded(true); }); },[]);
  const save = () => { setNotice(draft); dbSet('notice','main',{text:draft}); setEditing(false); };
  if(!loaded) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(59,26,10,0.6)",zIndex:4000,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:"#f8f9fc",borderRadius:"12px",width:"560px",maxWidth:"94vw",boxShadow:"0 10px 40px rgba(91,51,23,0.35)",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"14px 20px",background:"#fff",borderRadius:"12px 12px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div><div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px",marginBottom:"1px"}}>2027 품질팀</div><div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>📢 공지사항</div></div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:"20px 24px",minHeight:"140px"}}>
          {!editing
            ? <div style={{fontSize:"13px",color:"#1b1f4b",lineHeight:"1.9",whiteSpace:"pre-line",minHeight:"80px"}}>{notice.trim()||<span style={{color:"#d3d8e5",fontSize:"12px"}}>등록된 공지사항이 없습니다.</span>}</div>
            : <textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={7} placeholder="공지사항 내용을 입력하세요"
                style={{width:"100%",padding:"10px 12px",border:"1px solid #d3d8e5",borderRadius:"6px",fontSize:"13px",color:"#1b1f4b",background:"#fafbff",resize:"vertical",boxSizing:"border-box",fontFamily:"inherit",outline:"none",lineHeight:"1.8"}} />
          }
        </div>
        <div style={{padding:"12px 24px 16px",borderTop:"1px solid #e6e9f1",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <button onClick={()=>{ localStorage.setItem('notice_hide_until',new Date().toISOString().slice(0,10)); onClose(); }}
            style={{fontSize:"11px",color:"#7c86b8",background:"none",border:"1px solid #dfe3ec",borderRadius:"8px",padding:"5px 12px",cursor:"pointer"}}>오늘 다시 보지 않기</button>
          <div style={{display:"flex",gap:"8px"}}>
            {!editing
              ? <button onClick={()=>{ setDraft(notice); setEditing(true); }} style={{padding:"6px 16px",background:"#e6e9fb",border:"none",borderRadius:"8px",fontSize:"12px",color:"#2f3764",cursor:"pointer",fontWeight:"600"}}>수정</button>
              : <><button onClick={()=>setEditing(false)} style={{padding:"6px 16px",background:"#e6e9f1",border:"none",borderRadius:"8px",fontSize:"12px",color:"#3b4482",cursor:"pointer",fontWeight:"600"}}>취소</button>
                 <button onClick={save} style={{padding:"6px 18px",background:"linear-gradient(90deg,#5566c9,#7585de)",border:"none",borderRadius:"8px",fontSize:"12px",color:"#fff",cursor:"pointer",fontWeight:"700"}}>저장</button></>
            }
            <button onClick={onClose} style={{padding:"6px 16px",background:"#5566c9",border:"none",borderRadius:"8px",fontSize:"12px",color:"#fff",cursor:"pointer",fontWeight:"600"}}>닫기</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── LABS 업무지시 관리 팝업 ────────────────────────────────────
// CS 탭 = 기존 AS 문서 + CS 문서를 합쳐서 표시 (저장은 원래 문서에 그대로 보관)
const LABS_PARTS = [
  {key:"CS",   label:"CS",   color:"#4f8a8c"},
  {key:"소송", label:"소송", color:"#6a5f9e"},
];
const LABS_DOCS = ["AS","CS","소송"];
const LABS_STATUS       = ["미착수","진행중","완료","보류"];
const LABS_STATUS_COLOR = {미착수:"#64748b",진행중:"#b8860b",완료:"#4a7c59",보류:"#7c86b8"};
const LABS_STATUS_BG    = {미착수:"#f1f5f9",진행중:"#fef8e7",완료:"#e8f5ed",보류:"#f1f3fb"};
const LABS_EMPTY        = {업무지시:"",담당:"",지시일:"",목표일:"",이력:[],새진행:"",상태:"미착수"};
const labsLog = it => Array.isArray(it.이력) ? it.이력 : (it.진행사항 ? [{날짜:(it.등록일||"").slice(0,10),내용:it.진행사항}] : []);
const labsToday = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const labsDiff  = (target,today) => Math.round((new Date(target+"T00:00:00")-new Date(today+"T00:00:00"))/86400000);

function LabsModal({ onClose }) {
  const [part, setPart]     = useState("CS");
  const [data, setData]     = useState({AS:[],CS:[],소송:[]});
  const [loaded, setLoaded] = useState(false);
  const [filter, setFilter] = useState("미완료");
  const [form, setForm]     = useState(null);
  const today = labsToday();
  const listRef = useRef(null);

  useEffect(()=>{
    let alive=true;
    Promise.all(LABS_DOCS.map(k=>dbGet('labs',k))).then(res=>{
      if(!alive) return;
      const next={}; LABS_DOCS.forEach((k,i)=>{ next[k]=res[i]?.items||[]; });
      setData(next); setLoaded(true);
    });
    return ()=>{ alive=false; };
  },[]);

  // 저장 직전에 최신 데이터를 다시 읽어 반영 (여러 명이 열어둬도 서로 덮어쓰지 않도록)
  const mutate = async (key, fn) => {
    if(key==="CS"){
      const [la,lc] = await Promise.all([dbGet('labs','AS'),dbGet('labs','CS')]);
      const curA = la?.items || data.AS || [];
      const curC = lc?.items || data.CS || [];
      const combined = [...curA.map(it=>({...it,_src:"AS"})),...curC.map(it=>({...it,_src:"CS"}))];
      const next = fn(combined);
      const strip = it => { const {_src,...r}=it; return r; };
      const nextA = next.filter(it=>it._src==="AS").map(strip);
      const nextC = next.filter(it=>it._src!=="AS").map(strip);
      setData(prev=>({...prev,AS:nextA,CS:nextC}));
      dbSet('labs','AS',{items:nextA});
      dbSet('labs','CS',{items:nextC});
      return;
    }
    const latest = await dbGet('labs',key);
    const cur = latest?.items || data[key] || [];
    const next = fn(cur);
    setData(prev=>({...prev,[key]:next}));
    dbSet('labs',key,{items:next});
  };
  const listOf = key => key==="CS" ? [...(data.AS||[]).map(it=>({...it,_src:"AS"})),...(data.CS||[]).map(it=>({...it,_src:"CS"}))] : (data[key]||[]);

  const saveForm = () => {
    if(!form.업무지시.trim()) return;
    const now = new Date().toISOString().slice(0,16).replace("T"," ");
    const log = [...(form.이력||[])];
    if((form.새진행||"").trim()) log.push({날짜:today,내용:form.새진행.trim()});
    const {새진행,_src,...rest0} = form; const rest = {...rest0, ...(_src?{_src}:{})};
    const f = {...rest, 이력:log, 진행사항:log.length?log[log.length-1].내용:"", 완료일: form.상태==="완료" ? (form.완료일||today) : ""};
    mutate(part, cur=>{
      if(f.id) return cur.map(it=>it.id===f.id?{...it,...f,수정일:now}:it);
      return [...cur,{...f,id:`${Date.now()}-${Math.random().toString(36).slice(2,6)}`,등록일:now}];
    });
    setForm(null);
  };
  const changeStatus = (id,s) => mutate(part, cur=>cur.map(it=>it.id===id?{...it,상태:s,완료일:s==="완료"?today:""}:it));
  const remove = id => { if(window.confirm("이 업무지시를 삭제할까요?")) mutate(part, cur=>cur.filter(it=>it.id!==id)); };

  const isDone  = it => it.상태==="완료";
  const overdue = it => !isDone(it) && it.목표일 && it.목표일<today;
  const pInfo   = LABS_PARTS.find(p=>p.key===part);
  const items   = listOf(part);
  const shown   = items
    .filter(it=> filter==="전체" ? true : filter==="완료" ? isDone(it) : filter==="지연" ? overdue(it) : !isDone(it))
    .sort((a,b)=>{ if(isDone(a)!==isDone(b)) return isDone(a)?1:-1; return (b.지시일||"").localeCompare(a.지시일||""); });
  const cnt = {
    전체: items.length,
    미완료: items.filter(it=>!isDone(it)).length,
    완료: items.filter(isDone).length,
    지연: items.filter(overdue).length,
  };
  const COLS = "minmax(0,1fr) 110px 120px";
  const inp = {width:"100%",padding:"6px 8px",border:"1px solid #cbd5e1",borderRadius:"5px",fontSize:"12px",color:"#1e293b",background:"#fff",boxSizing:"border-box",fontFamily:"inherit",outline:"none"};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,25,50,0.5)",zIndex:4000,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:"#f8f9fc",borderRadius:"12px",width:"1080px",maxWidth:"96vw",height:"975px",maxHeight:"94vh",minWidth:"640px",minHeight:"360px",resize:"both",overflow:"hidden",display:"flex",flexDirection:"column",boxShadow:"0 10px 40px rgba(40,50,100,0.3)"}}>
        {/* 헤더 */}
        <div style={{padding:"14px 20px",background:"#fff",borderRadius:"12px 12px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
          <div><div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px",marginBottom:"1px"}}>2027 품질팀</div><div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>🧪 LABS 업무지시 관리</div></div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
        </div>

        {/* 파트 탭 */}
        <div style={{padding:"10px 20px 0",background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",gap:"6px",flexShrink:0}}>
          {LABS_PARTS.map(p=>{
            const list=listOf(p.key);
            const open=list.filter(it=>!isDone(it)).length;
            const late=list.filter(overdue).length;
            const isA=part===p.key;
            return (
              <button key={p.key} onClick={()=>{ setPart(p.key); setForm(null); }}
                style={{display:"flex",alignItems:"center",gap:"6px",padding:"7px 18px",background:isA?p.color:"transparent",border:`1.5px solid ${isA?p.color:"#cbd5e1"}`,borderBottom:"none",borderRadius:"8px 8px 0 0",cursor:"pointer",color:isA?"#fff":"#475569",fontWeight:"700",fontSize:"13px",marginBottom:"-1px"}}>
                {p.label}
                <span style={{background:isA?"rgba(255,255,255,0.3)":p.color+"20",color:isA?"#fff":p.color,fontSize:"10px",fontWeight:"800",padding:"1px 7px",borderRadius:"8px"}}>진행 {open}</span>
                {late>0&&<span style={{background:"#dc2626",color:"#fff",fontSize:"10px",fontWeight:"800",padding:"1px 7px",borderRadius:"8px"}}>지연 {late}</span>}
              </button>
            );
          })}
        </div>

        {/* 필터 + 신규 */}
        <div style={{padding:"9px 20px",background:"#fff",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"8px",flexShrink:0}}>
          <div style={{display:"flex",gap:"4px",background:"#f1f5f9",borderRadius:"8px",padding:"3px"}}>
            {["미완료","지연","완료","전체"].map(f=>(
              <button key={f} onClick={()=>setFilter(f)}
                style={{padding:"4px 12px",background:filter===f?"#fff":"transparent",border:"none",borderRadius:"6px",cursor:"pointer",fontSize:"11px",fontWeight:filter===f?"700":"400",color:filter===f?(f==="지연"?"#dc2626":pInfo.color):"#64748b",boxShadow:filter===f?"0 1px 3px rgba(0,0,0,0.1)":"none"}}>
                {f} <span style={{fontWeight:"800",color:f==="지연"&&cnt[f]>0?"#dc2626":"#94a3b8"}}>{cnt[f]}</span>
              </button>
            ))}
          </div>
          <button onClick={()=>setForm(form?null:{...LABS_EMPTY,지시일:today})}
            style={{padding:"6px 16px",background:form?"#e2e8f0":pInfo.color,border:"none",borderRadius:"8px",fontSize:"12px",color:form?"#475569":"#fff",cursor:"pointer",fontWeight:"700"}}>
            {form?"✕ 닫기":"+ 업무지시 등록"}
          </button>
        </div>

        {/* 등록/수정 폼 */}
        {form&&(
          <div style={{padding:"12px 20px",background:"#f4f6fb",borderBottom:"2px solid #6b76a8",flexShrink:0}}>
            <div style={{fontSize:"11px",fontWeight:"700",color:"#3b4468",marginBottom:"8px"}}>{form.id?"✏️ 업무지시 수정":`📝 ${pInfo.label} 업무지시 등록`}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"8px",marginBottom:"8px"}}>
              <div style={{gridColumn:"1/-1"}}>
                <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>업무지시 *</div>
                <textarea value={form.업무지시} onChange={e=>setForm(p=>({...p,업무지시:e.target.value}))} rows={2} placeholder="지시 내용을 입력하세요" style={{...inp,resize:"vertical",lineHeight:"1.5"}} />
              </div>
              <div>
                <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>담당</div>
                <input value={form.담당} onChange={e=>setForm(p=>({...p,담당:e.target.value}))} placeholder="담당자" style={inp} />
              </div>
              <div>
                <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>업무지시일</div>
                <input type="date" value={form.지시일||""} onChange={e=>setForm(p=>({...p,지시일:e.target.value}))} style={inp} />
              </div>
              <div>
                <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>완료목표일</div>
                <input type="date" value={form.목표일} onChange={e=>setForm(p=>({...p,목표일:e.target.value}))} style={inp} />
              </div>
              <div>
                <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>상태</div>
                <select value={form.상태} onChange={e=>setForm(p=>({...p,상태:e.target.value}))} style={inp}>{LABS_STATUS.map(s=><option key={s}>{s}</option>)}</select>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>진행사항 (저장 시 오늘 날짜 {today}로 누적 기록)</div>
                {(form.이력||[]).length>0&&(
                  <div style={{marginBottom:"6px",background:"#fff",border:"1px solid #cbd5e1",borderRadius:"5px",maxHeight:"170px",overflowY:"auto"}}>
                    {(form.이력||[]).map((h,hi)=>({h,hi})).reverse().map(({h,hi})=>(
                      <div key={hi} style={{display:"flex",gap:"8px",alignItems:"flex-start",padding:"5px 8px",borderBottom:"1px solid #eef2f2",fontSize:"11px"}}>
                        <span style={{flexShrink:0,fontWeight:"700",color:"#3b4468",background:"#e3e7f5",padding:"0 6px",borderRadius:"6px",fontSize:"10px",lineHeight:"18px"}}>{h.날짜||"-"}</span>
                        <span style={{flex:1,color:"#334155",lineHeight:"1.5",whiteSpace:"pre-line"}}>{h.내용}</span>
                        <button type="button" onClick={()=>setForm(p=>({...p,이력:p.이력.filter((_,k)=>k!==hi)}))} style={{background:"none",border:"none",color:"#c0703a",cursor:"pointer",fontSize:"12px",padding:0}}>✕</button>
                      </div>
                    ))}
                  </div>
                )}
                <textarea value={form.새진행||""} onChange={e=>setForm(p=>({...p,새진행:e.target.value}))} rows={2} placeholder="새 진행사항을 입력하세요 (기존 기록은 유지되고 날짜와 함께 추가됩니다)" style={{...inp,resize:"vertical",lineHeight:"1.5"}} />
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"flex-end",gap:"6px"}}>
              {form.id&&<button onClick={()=>{ remove(form.id); setForm(null); }} style={{marginRight:"auto",padding:"5px 14px",background:"#fff5f5",border:"1px solid #fecaca",borderRadius:"8px",fontSize:"11px",color:"#ef4444",cursor:"pointer",fontWeight:"700"}}>🗑 삭제</button>}
              <button onClick={()=>setForm(null)} style={{padding:"5px 14px",background:"#e2e8f0",border:"none",borderRadius:"8px",fontSize:"11px",color:"#475569",cursor:"pointer",fontWeight:"600"}}>취소</button>
              <button onClick={saveForm} style={{padding:"5px 18px",background:form.업무지시.trim()?"#3b4468":"#94a3b8",border:"none",borderRadius:"8px",fontSize:"11px",color:"#fff",cursor:form.업무지시.trim()?"pointer":"default",fontWeight:"700"}}>{form.id?"수정 저장":"등록"}</button>
            </div>
          </div>
        )}

        {/* 목록 헤더 */}
        <div style={{display:"grid",gridTemplateColumns:COLS,gap:"10px",padding:"7px 20px",background:"#f3f4f8",borderBottom:"1px solid #e3e6ee",flexShrink:0}}>
          {["업무지시","담당","상태"].map((h,i)=><div key={i} style={{fontSize:"11px",fontWeight:"700",color:"#4b5563"}}>{h}</div>)}
        </div>

        {/* 목록 */}
        <div ref={listRef} style={{flex:1,overflowY:"auto"}}>
          {!loaded&&<div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>불러오는 중...</div>}
          {loaded&&shown.length===0&&<div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>{filter==="전체"?"등록된 업무지시가 없습니다":`${filter} 업무지시가 없습니다`}</div>}
          {loaded&&shown.map(it=>{
            const late=overdue(it);
            const sc=LABS_STATUS_COLOR[it.상태]||"#64748b";
            return (
              <div key={it.id}
                onClick={()=>{ setForm({...it,이력:labsLog(it),새진행:""}); if(listRef.current) listRef.current.scrollTop=0; }}
                title="클릭하면 지시일·목표일·진행사항 전체를 볼 수 있습니다"
                style={{display:"grid",gridTemplateColumns:COLS,gap:"12px",padding:"12px 20px",borderBottom:"1px solid #e5e8f0",borderLeft:`5px solid ${late?"#dc2626":sc}`,background:late?"#fff5f5":isDone(it)?"#f4f7f5":"#fff",alignItems:"center",opacity:isDone(it)?0.7:1,cursor:"pointer"}}>
                <div style={{minWidth:0,fontSize:"14px",fontWeight:"700",color:isDone(it)?"#64748b":"#111827",lineHeight:"1.45",whiteSpace:"pre-line",overflow:"hidden",display:"-webkit-box",WebkitLineClamp:3,WebkitBoxOrient:"vertical",textDecoration:isDone(it)?"line-through":"none"}}>
                  {late&&<span style={{display:"inline-block",marginRight:"6px",fontSize:"10px",fontWeight:"800",color:"#fff",background:"#dc2626",padding:"1px 6px",borderRadius:"6px",textDecoration:"none"}}>지연</span>}
                  {it.업무지시}
                </div>
                <div style={{fontSize:"13px",fontWeight:"600",color:"#334155",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.담당||"-"}</div>
                <div onClick={e=>e.stopPropagation()}>
                  <select value={it.상태} onChange={e=>changeStatus(it.id,e.target.value)}
                    style={{width:"100%",padding:"5px 6px",border:`1px solid ${sc}`,borderRadius:"6px",fontSize:"12px",fontWeight:"700",color:sc,background:LABS_STATUS_BG[it.상태]||"#fff",outline:"none",cursor:"pointer"}}>
                    {LABS_STATUS.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{padding:"10px 20px 14px",borderTop:"1px solid #e2e8f0",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
          <span style={{fontSize:"10px",color:"#94a3b8"}}>완료목표일이 지난 미완료 건은 자동으로 "지연"으로 표시됩니다 · 우측 하단 모서리를 끌어 창 크기를 조절할 수 있습니다</span>
          
        </div>
      </div>
    </div>
  );
}

// ── AI업무전환 팝업 ────────────────────────────────────────────
const AI_WORK_LINKS = [
  {id:"remicon", icon:"🏭", title:"레미콘 공장 사전검수 대시보드", desc:"레미콘 공장 사전검수 종합보고 대시보드", href:"/remicon-dashboard.html"},
  {id:"exteriorBi", icon:"🏢", title:"준공단지 외벽 BI 현황 대시보드", desc:"현대산업개발 준공단지 외벽 BI 현황", href:"/exterior-bi-dashboard.html"},
  {id:"review", icon:"📝", title:"품질점검 강평", desc:"품질점검 강평 자동화 도구", href:"https://script.google.com/macros/s/AKfycbx2iawukavqOgMdDbJh0oNj47zUktiTcZQxXRBFIx-3iQfpkUX8ThS2jxBPw1SvH3la7A/exec"},
  {id:"qcRestricted", icon:"📊", title:"품질점검 종합 현황판", desc:"품질점검 종합 현황판", href:"https://qc-dashboard-gold.vercel.app/"},
  {id:"tools", icon:"🧰", title:"IPARK 품질관리 도구모음", desc:"IPARK 품질관리 도구모음", href:"/quality-tools.html"},
  {id:"schedule", icon:"🗓️", title:"품질 일정관리 보드", desc:"품질팀 일정관리 보드", href:"https://qc-schedule.vercel.app/"},
  {id:"performance", icon:"📈", title:"품질팀 이행실적 대시보드", desc:"품질팀 이행실적 대시보드", href:"https://2026-quality-dashboard.vercel.app/"},
  {id:"openhouseDefect", icon:"🏠", title:"오픈하우스 하자 처리 현황 (AI분석)", desc:"오픈하우스 전 하자 처리 진행률 · D-7 목표선 · AI 예측", href:"https://hdc-openhouse-defect-public.vercel.app/"},
  {id:"judgmentPredict", icon:"⚖️", title:"하자소송 판결금 예측 (HS1·HS2)", desc:"하자소송 판결금 예측 모델 · 감정 전(HS1) / 감정 후(HS2)", href:"https://judgment-data-lab.vercel.app/"},
];
function AIWorkModal({ onClose }) {
  const [links, setLinks] = useState(AI_WORK_LINKS);
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);

  useEffect(()=>{
    dbGet('settings','aiWorkOrder').then(d=>{
      const order = d?.order;
      if(!order || !Array.isArray(order)) return;
      const byId = Object.fromEntries(AI_WORK_LINKS.map(l=>[l.id,l]));
      const ordered = order.map(id=>byId[id]).filter(Boolean);
      const missing = AI_WORK_LINKS.filter(l=>!order.includes(l.id));
      setLinks([...ordered, ...missing]);
    });
  },[]);

  const saveOrder = (newLinks) => {
    setLinks(newLinks);
    dbSet('settings','aiWorkOrder',{order:newLinks.map(l=>l.id)});
  };

  const handleDrop = (dropIdx) => {
    if(dragIdx===null || dragIdx===dropIdx){ setDragIdx(null); setOverIdx(null); return; }
    const arr=[...links];
    const [moved]=arr.splice(dragIdx,1);
    arr.splice(dropIdx,0,moved);
    saveOrder(arr);
    setDragIdx(null); setOverIdx(null);
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(45,20,60,0.6)",zIndex:4000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div style={{background:"#f8f9fc",borderRadius:"12px",width:"560px",maxWidth:"94vw",boxShadow:"0 10px 40px rgba(88,28,135,0.35)",display:"flex",flexDirection:"column"}} onClick={e=>e.stopPropagation()}>
        <div style={{padding:"14px 20px",background:"#fff",borderRadius:"12px 12px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div><div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px",marginBottom:"1px"}}>2027 품질팀</div><div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>🤖 AI업무전환</div></div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:"6px 20px 0",fontSize:"10px",color:"#7c86b8"}}>⠿ 손잡이를 드래그해서 순서를 바꿀 수 있어요</div>
        <div style={{padding:"10px 18px 16px",display:"flex",flexDirection:"column",gap:"8px"}}>
          {links.map((item,i)=>{
            const Tag = item.disabled ? "div" : "a";
            const isDragOver = overIdx===i && dragIdx!==null && dragIdx!==i;
            return (
            <div key={item.id}
              draggable
              onDragStart={()=>setDragIdx(i)}
              onDragOver={e=>{ e.preventDefault(); if(overIdx!==i) setOverIdx(i); }}
              onDragLeave={()=>{ if(overIdx===i) setOverIdx(null); }}
              onDrop={e=>{ e.preventDefault(); handleDrop(i); }}
              onDragEnd={()=>{ setDragIdx(null); setOverIdx(null); }}
              style={{display:"flex",alignItems:"center",gap:"6px",outline:isDragOver?"2px dashed #a855f7":"none",borderRadius:"10px",opacity:dragIdx===i?0.4:1,transition:"opacity 0.15s"}}>
              <span style={{cursor:"grab",color:"#d3d8e5",fontSize:"14px",flexShrink:0,touchAction:"none"}}>⠿</span>
              <Tag {...(item.disabled?{}:{href:item.href,target:"_blank",rel:"noopener noreferrer"})}
                style={{display:"flex",alignItems:"center",gap:"12px",padding:"12px 14px",background:item.disabled?"#f2ede8":"#fff",border:"1px solid #e6e9f1",borderRadius:"10px",textDecoration:"none",transition:"background 0.15s",opacity:item.disabled?0.55:1,cursor:item.disabled?"not-allowed":"pointer",flex:1,minWidth:0}}
                onMouseEnter={e=>{ if(!item.disabled) e.currentTarget.style.background="#f4ecf9"; }}
                onMouseLeave={e=>{ if(!item.disabled) e.currentTarget.style.background="#fff"; }}>
                <span style={{fontSize:"22px",flexShrink:0,filter:item.disabled?"grayscale(1)":"none"}}>{item.icon}</span>
                <div style={{minWidth:0,flex:1}}>
                  <div style={{fontSize:"13px",fontWeight:"700",color:item.disabled?"#8a7a6a":"#1b1f4b"}}>{item.title}{item.disabled&&<span style={{marginLeft:"6px",fontSize:"9px",fontWeight:"700",color:"#b45309",background:"#fef3c7",padding:"1px 6px",borderRadius:"6px"}}>🔒 대외비</span>}</div>
                  <div style={{fontSize:"11px",color:"#7c86b8",marginTop:"1px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{item.desc}</div>
                </div>
                {!item.disabled&&<span style={{fontSize:"14px",color:"#a855f7",flexShrink:0}}>↗</span>}
              </Tag>
            </div>
            );
          })}
        </div>
        <div style={{padding:"12px 24px 16px",borderTop:"1px solid #e6e9f1",display:"flex",justifyContent:"flex-end"}}>
          <button onClick={onClose} style={{padding:"6px 16px",background:"#581c87",border:"none",borderRadius:"8px",fontSize:"12px",color:"#fff",cursor:"pointer",fontWeight:"600"}}>닫기</button>
        </div>
      </div>
    </div>
  );
}

// ── AX 전환과제: 조직도 → 개인 클릭 → 과제 (일정 공정표 · 추진경과 공유) ──────────
const AX_COL = 'ax2027';
const AX_TASK_MAX = 12;
const axUid = () => `${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
const axBlank = () => ({id:axUid(), title:"", start:"", due:"", progress:0, tasks:[], log:[], asis:"", tobe:"", kpi:""});
const axAddDays = (ds, n) => { const d=new Date((ds||axToday())+"T00:00:00"); d.setDate(d.getDate()+n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const axTaskBlank = () => { const st=axToday(); return {id:axUid(), name:"", start:st, end:axAddDays(st,7), actual:0}; };
const AX_ACTUAL_STEPS = [0,10,20,30,40,50,60,70,80,90,100];
const axInp = {width:"100%",padding:"6px 8px",border:"1px solid #cbd5e1",borderRadius:"6px",fontSize:"12px",color:"#1e293b",background:"#fff",boxSizing:"border-box",fontFamily:"inherit",outline:"none",resize:"vertical",lineHeight:"1.5"};
const axSec = {fontSize:"11px",fontWeight:"800",color:"#3b4468",margin:"14px 0 6px"};
const AX_DETAIL = [
  {key:"asis", label:"AS-IS (현재)",         ph:"현재 업무 방식과 문제점", rows:2},
  {key:"tobe", label:"TO-BE (목표 방향)",     ph:"AX 적용 후 업무 방식", rows:2},
  {key:"kpi",  label:"정량적인 목표설정",     ph:"예) VOC 불만율 1.6% 이하 · 동일 유형 재발 30% 감소", rows:2, full:true},
];
const axToday = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const axDiff = (a,b) => Math.round((new Date(a+"T00:00:00")-new Date(b+"T00:00:00"))/86400000);
const axTasksOf = it => (it&&it.tasks||[]).filter(t=>t.name&&t.name.trim());
// 진행률: 일정 작업이 있으면 작업 실적의 평균, 없으면 직접 입력값
const axProg = it => { const t=axTasksOf(it); return t.length ? Math.round(t.reduce((a,x)=>a+(Number(x.actual)||0),0)/t.length) : (Number(it?.progress)||0); };
const axAvg = items => items&&items.length ? Math.round(items.reduce((a,x)=>a+axProg(x),0)/items.length) : 0;
const axDday = d => { if(!d) return ""; const n=axDiff(d,axToday()); return n<0?`지연 ${-n}일`:n===0?"D-Day":`D-${n}`; };
const axLogSorted = it => [...(it?.log||[])].sort((a,b)=>(b.date||"").localeCompare(a.date||""));

// 공정표(간트): 계획 기간(회색) 안에 실적(색)을 채워서 표시, 오늘 날짜는 빨간 선
function AXGantt({ tasks, color }) {
  const valid = (tasks||[]).filter(t=>t.name&&t.start&&t.end&&t.end>=t.start);
  if(!valid.length) return <div style={{fontSize:"11px",color:"#94a3b8",padding:"8px 0"}}>작업의 시작·종료일을 입력하면 공정표가 표시됩니다.</div>;
  const min=[...valid.map(t=>t.start)].sort()[0];
  const max=[...valid.map(t=>t.end)].sort().reverse()[0];
  const span=Math.max(1,axDiff(max,min)+1);
  const left=d=>(axDiff(d,min)/span)*100;
  const wid=(s,e)=>((axDiff(e,s)+1)/span)*100;
  const today=axToday();
  const inRange=today>=min&&today<=max;
  return (
    <div style={{background:"#fff",border:"1px solid #e2e8f0",borderRadius:"8px",padding:"10px 12px"}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:"9px",color:"#64748b",marginLeft:"158px",marginBottom:"6px"}}>
        <span>{min}</span>
        <span>{max}{inRange&&<b style={{color:"#dc2626",marginLeft:"6px"}}>● 오늘 {today.slice(5)}</b>}</span>
      </div>
      {valid.map(t=>(
        <div key={t.id} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
          <div title={t.name} style={{width:"150px",flexShrink:0,fontSize:"11px",fontWeight:"700",color:"#334155",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</div>
          <div style={{flex:1,position:"relative",height:"18px",background:"#f8fafc",borderRadius:"4px"}}>
            <div style={{position:"absolute",left:`${left(t.start)}%`,width:`${wid(t.start,t.end)}%`,top:"3px",height:"12px",background:"#e2e8f0",borderRadius:"3px",overflow:"hidden"}}>
              <div style={{width:`${Math.min(100,Math.max(0,Number(t.actual)||0))}%`,height:"100%",background:color}} />
            </div>
            {inRange&&<div style={{position:"absolute",left:`${left(today)}%`,top:0,bottom:0,width:"2px",background:"#dc2626"}} />}
          </div>
          <span style={{width:"38px",flexShrink:0,textAlign:"right",fontSize:"11px",fontWeight:"800",color}}>{Number(t.actual)||0}%</span>
        </div>
      ))}
      <div style={{display:"flex",gap:"12px",fontSize:"9px",color:"#64748b",marginTop:"4px",marginLeft:"158px"}}>
        <span>■ 회색: 계획 기간</span><span style={{color}}>■ 색: 실적</span>
      </div>
    </div>
  );
}

function AXModal({ onClose, orderMap={}, onOrder }) {
  // 조직도 기준 인원 (공석 제외, 휴직자 포함 표시)
  const people = ORG_GROUP_KEYS.flatMap(g=>ORG_GROUPS[g].keys.flatMap(k=>ORG27[k].roster.filter(r=>!r.vacant).map(r=>({name:r.name, role:r.role, note:r.note, g, pk:k}))));
  const [axData, setAxData] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [view, setView]     = useState({name:null});   // name이 없으면 조직도
  const [draft, setDraft]   = useState(null);
  const [saving, setSaving] = useState(false);
  const [dragKey, setDragKey] = useState(null);
  const [overKey, setOverKey] = useState(null);
  const [quick, setQuick]   = useState({});            // 과제별 빠른 경과 입력 {id:{date,text}}
  const [dlogNew, setDlogNew] = useState({date:axToday(), text:""});

  useEffect(()=>{
    let alive=true;
    Promise.all(people.map(p=>dbGet(AX_COL,p.name))).then(res=>{
      if(!alive) return;
      const next={}; people.forEach((p,i)=>{ next[p.name]=res[i]?.items||[]; });
      setAxData(next); setLoaded(true);
    });
    return ()=>{ alive=false; };
  },[]);

  // 저장 직전 최신 데이터를 다시 읽어 반영 (여러 명이 동시에 작성해도 덮어쓰지 않도록)
  const writeItems = async (name, fn) => {
    const latest = await dbGet(AX_COL, name);
    const cur = latest?.items || axData[name] || [];
    const next = fn(cur);
    setAxData(prev=>({...prev,[name]:next}));
    await dbSet(AX_COL, name, {items:next});
  };

  // 조직도 드래그 순서 변경 (대시보드 조직도와 같은 순서 저장)
  const dropOn = (g, targetName) => {
    if(!dragKey || dragKey.g!==g || dragKey.name===targetName || !onOrder){ setDragKey(null); setOverKey(null); return; }
    const ids = groupRosterOrdered(g, orderMap).map(x=>x._id);
    const from = ids.indexOf(dragKey.name), to = ids.indexOf(targetName);
    if(from<0 || to<0){ setDragKey(null); setOverKey(null); return; }
    ids.splice(from,1); ids.splice(to,0,dragKey.name);
    onOrder(g, ids);
    setDragKey(null); setOverKey(null);
  };

  const saveDraft = async () => {
    if(!draft || !draft.title.trim() || saving) return;
    setSaving(true);
    const now = new Date().toISOString().slice(0,16).replace("T"," ");
    const tasks = axTasksOf(draft).map(t=>({...t, name:t.name.trim(), actual:Number(t.actual)||0}));
    const clean = {
      ...draft, title:draft.title.trim(), tasks,
      log:(draft.log||[]).filter(l=>(l.text||"").trim()),
      progress:axProg({...draft, tasks}), updatedAt:now,
    };
    await writeItems(view.name, cur => cur.some(x=>x.id===clean.id) ? cur.map(x=>x.id===clean.id?clean:x) : [...cur, clean]);
    setSaving(false); setDraft(null);
  };
  const removeItem = async (id) => {
    if(!window.confirm("이 AX 과제를 삭제할까요?")) return;
    await writeItems(view.name, cur => cur.filter(x=>x.id!==id));
    setDraft(null);
  };
  // 상세 화면에서 바로 추진경과 기록 (즉시 공유)
  const qv = id => quick[id] || {date:axToday(), text:""};
  const setQv = (id, patch) => setQuick(prev=>({...prev, [id]:{...qv(id), ...patch}}));
  const addQuickLog = async (item) => {
    const text = qv(item.id).text.trim(); if(!text) return;
    const date = qv(item.id).date || axToday();
    await writeItems(view.name, cur => cur.map(x=>x.id===item.id ? {...x, log:[...(x.log||[]), {id:axUid(), date, text}]} : x));
    setQv(item.id, {text:""});
  };
  const removeLog = async (item, logId) => {
    await writeItems(view.name, cur => cur.map(x=>x.id===item.id ? {...x, log:(x.log||[]).filter(l=>l.id!==logId)} : x));
  };
  // 입력 폼 내 작업·경과 편집
  const updTask = (id, patch) => setDraft(p=>({...p, tasks:(p.tasks||[]).map(t=>t.id===id?{...t,...patch}:t)}));
  const [focusTaskId, setFocusTaskId] = useState(null);
  const addTask = () => { const t=axTaskBlank(); setFocusTaskId(t.id); setDraft(p=>({...p, tasks:[...(p.tasks||[]), t]})); };
  const delTask = id => setDraft(p=>({...p, tasks:(p.tasks||[]).filter(t=>t.id!==id)}));
  const addDraftLog = () => {
    if(!dlogNew.text.trim()) return;
    setDraft(p=>({...p, log:[...(p.log||[]), {id:axUid(), date:dlogNew.date||axToday(), text:dlogNew.text.trim()}]}));
    setDlogNew(n=>({...n, text:""}));
  };
  const delDraftLog = id => setDraft(p=>({...p, log:(p.log||[]).filter(l=>l.id!==id)}));

  const pInfo   = view.name ? people.find(p=>p.name===view.name) : null;
  const items   = view.name ? (axData[view.name]||[]) : [];
  const color   = pInfo ? groupColor(pInfo.g) : "#4f5ba6";
  const doneCnt = people.filter(p=>(axData[p.name]||[]).length>0).length;
  const draftHasTasks = axTasksOf(draft).length>0;

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,25,50,0.5)",zIndex:4000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#f8f9fc",borderRadius:"12px",width:"1040px",maxWidth:"96vw",height:"880px",maxHeight:"92vh",display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 10px 40px rgba(40,50,100,0.3)"}}>
        {/* 헤더 */}
        <div style={{padding:"14px 20px",background:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0,borderBottom:"1px solid #e2e8f0"}}>
          <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
            {view.name&&<button onClick={()=>{ setView({name:null}); setDraft(null); }} style={{padding:"5px 12px",background:"#eef0ff",border:"1px solid #c7cdf0",borderRadius:"8px",fontSize:"11px",fontWeight:"700",color:"#3b4468",cursor:"pointer"}}>← 조직도</button>}
            <div>
              <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px",marginBottom:"1px"}}>2027 품질팀</div>
              <div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>{view.name?`📑 ${view.name} · AX 전환과제`:"📑 AX 전환과제 조직도"}</div>
            </div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
        </div>

        {/* 본문 */}
        <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
          {!loaded&&<div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>불러오는 중...</div>}

          {/* 1단계: 조직도 */}
          {loaded&&!view.name&&(
            <>
              <div style={{fontSize:"12px",color:"#475569",marginBottom:"12px"}}>작성 완료 <b style={{color:"#1f2540"}}>{doneCnt}</b> / {people.length}명 · 카드를 드래그해 순서를 바꿀 수 있고, 이름을 클릭하면 개인별 AX 과제를 볼 수 있습니다</div>
              {ORG_GROUP_KEYS.map(g=>{
                const gc=groupColor(g);
                const list=groupRosterOrdered(g, orderMap).filter(r=>!r.vacant).map(r=>({name:r.name, role:r.role, note:r.note, g, pk:r._pk}));
                return (
                  <div key={g} style={{marginBottom:"16px",background:"#fff",border:`1px solid ${gc}80`,borderTop:`4px solid ${gc}`,borderRadius:"10px",overflow:"hidden"}}>
                    <div style={{background:gc+"18",padding:"8px 14px",display:"flex",alignItems:"baseline",gap:"8px"}}>
                      <span style={{fontSize:"14px",fontWeight:"800",color:gc}}>{g}</span>
                      <span style={{fontSize:"11px",color:"#6b4a2e"}}>{ORG_GROUPS[g].desc}</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px",padding:"10px"}}>
                      {list.map(p=>{
                        const its=axData[p.name]||[];
                        return (
                          <div key={p.name} draggable
                            onDragStart={()=>setDragKey({g,name:p.name})}
                            onDragEnd={()=>{ setDragKey(null); setOverKey(null); }}
                            onDragOver={e=>{ e.preventDefault(); if(dragKey&&dragKey.g===g&&overKey!==p.name) setOverKey(p.name); }}
                            onDragLeave={()=>{ if(overKey===p.name) setOverKey(null); }}
                            onDrop={e=>{ e.preventDefault(); dropOn(g,p.name); }}
                            onClick={()=>{ setView({name:p.name}); setDraft(null); }}
                            onMouseEnter={e=>{ e.currentTarget.style.background="#eef0ff"; e.currentTarget.style.borderColor=gc; }}
                            onMouseLeave={e=>{ e.currentTarget.style.background="#fff"; e.currentTarget.style.borderColor="#e6e9f1"; }}
                            style={{display:"flex",alignItems:"flex-start",gap:"10px",padding:"10px",border:"1px solid #e6e9f1",borderRadius:"8px",background:"#fff",cursor:"grab",transition:"all 0.12s",outline:(dragKey&&dragKey.g===g&&overKey===p.name)?"2px dashed #4f5ba6":"none",opacity:(dragKey&&dragKey.name===p.name)?0.4:1}}>
                            {PHOTOS[p.name]&&<img src={PHOTOS[p.name]} alt={p.name} style={{width:"40px",height:"50px",objectFit:"cover",borderRadius:"4px",border:"1px solid #dfe3ec",flexShrink:0}} />}
                            <div style={{minWidth:0,flex:1}}>
                              <div style={{display:"flex",alignItems:"center",gap:"5px",flexWrap:"wrap"}}>
                                <span style={{fontSize:"13px",fontWeight:"800",color:"#1b1f4b"}}>{p.name}</span>
                                {p.role&&<span style={{fontSize:"9px",fontWeight:"700",color:gc,background:gc+"18",border:`1px solid ${gc}50`,padding:"0 5px",borderRadius:"8px"}}>{p.role}</span>}
                                {p.note&&<span style={{fontSize:"9px",fontWeight:"700",color:"#78716c",background:"#e7e5e4",padding:"0 5px",borderRadius:"8px"}}>{p.note}</span>}
                              </div>
                              <div style={{marginTop:"5px"}}>
                                {its.length>0 ? (
                                  its.map((x,xi)=>(
                                    <div key={x.id} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"2px"}}>
                                      <div style={{flex:1,minWidth:0,fontSize:"11px",color:"#334155",fontWeight:"600",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{xi+1}. {x.title}</div>
                                      <span style={{flexShrink:0,width:"40px",textAlign:"right",fontSize:"11px",fontWeight:"800",color:gc}}>{axProg(x)}%</span>
                                    </div>
                                  ))
                                ) : <span style={{fontSize:"10px",fontWeight:"700",color:"#94a3b8",background:"#f1f5f9",padding:"1px 8px",borderRadius:"8px"}}>미작성</span>}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {/* 2단계: 개인별 과제 */}
          {loaded&&view.name&&pInfo&&(
            <>
              <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"12px",padding:"10px 14px",background:"#fff",border:`1px solid ${color}60`,borderLeft:`5px solid ${color}`,borderRadius:"8px"}}>
                {PHOTOS[view.name]&&<img src={PHOTOS[view.name]} alt={view.name} style={{width:"46px",height:"58px",objectFit:"cover",borderRadius:"5px",border:"1px solid #dfe3ec"}} />}
                <div style={{flex:1}}>
                  <div style={{fontSize:"15px",fontWeight:"800",color:"#1b1f4b"}}>{view.name} {pInfo.role&&<span style={{fontSize:"11px",color,fontWeight:"700"}}>· {pInfo.role}</span>}</div>
                  <div style={{fontSize:"11px",color:"#64748b",marginTop:"2px"}}>{pInfo.g} 파트 · 작성 {items.length}건{items.length>0&&` · 평균 진행률 ${axAvg(items)}%`}</div>
                </div>
                <button onClick={()=>setDraft(axBlank())} disabled={!!draft}
                  style={{padding:"7px 14px",background:draft?"#cbd5e1":color,border:"none",borderRadius:"8px",fontSize:"12px",color:"#fff",fontWeight:"700",cursor:draft?"default":"pointer"}}>
                  + 과제 추가
                </button>
              </div>

              {items.length===0&&!draft&&(
                <div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0",background:"#fff",border:"1px dashed #cbd5e1",borderRadius:"10px"}}>아직 작성된 AX 과제가 없습니다. "+ 과제 추가"로 작성해 주세요.</div>
              )}

              {/* 등록 · 수정 폼 */}
              {draft&&(
                <div style={{background:"#f4f6fb",border:"1px solid #c7cdf0",borderRadius:"10px",padding:"14px",marginBottom:"12px"}}>
                  <div style={{fontSize:"12px",fontWeight:"800",color:"#3b4468",marginBottom:"8px"}}>{items.some(x=>x.id===draft.id)?"✏️ AX 과제 수정":"📝 AX 과제 등록"}</div>

                  <div style={{marginBottom:"8px"}}>
                    <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>과제명 *</div>
                    <input value={draft.title} onChange={e=>setDraft(p=>({...p,title:e.target.value}))} placeholder="예) 고객 불만 분석 기반 재발 방지 체계 구축" style={{...axInp,resize:"none"}} />
                  </div>

                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"8px"}}>
                    <div>
                      <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>시작일</div>
                      <input type="date" value={draft.start||""} onChange={e=>setDraft(p=>({...p,start:e.target.value}))} style={axInp} />
                    </div>
                    <div>
                      <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>완료 목표일</div>
                      <input type="date" value={draft.due||""} onChange={e=>setDraft(p=>({...p,due:e.target.value}))} style={axInp} />
                    </div>
                    <div>
                      <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>진행률 (%){draftHasTasks&&" · 일정 실적 평균"}</div>
                      <input type="number" min={0} max={100} disabled={draftHasTasks}
                        value={draftHasTasks?axProg(draft):(draft.progress??0)}
                        onChange={e=>setDraft(p=>({...p,progress:Math.max(0,Math.min(100,Number(e.target.value)||0))}))} style={{...axInp,background:draftHasTasks?"#f1f5f9":"#fff"}} />
                    </div>
                  </div>

                  {/* 세부 내용 */}
                  <div style={axSec}>세부 내용</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px"}}>
                    {AX_DETAIL.map(f=>(
                      <div key={f.key} style={f.full?{gridColumn:"1 / -1"}:undefined}>
                        <div style={{fontSize:"10px",color:"#64748b",marginBottom:"2px"}}>{f.label}</div>
                        <textarea value={draft[f.key]||""} onChange={e=>setDraft(p=>({...p,[f.key]:e.target.value}))} rows={f.rows} placeholder={f.ph} style={axInp} />
                      </div>
                    ))}
                  </div>

                  {/* 일정계획 (공정표) */}
                  <div style={axSec}>📊 일정계획 (공정표) — 작업별 계획 기간과 실적(%)을 입력하세요</div>
                  <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr 1fr 84px 28px",gap:"6px",fontSize:"10px",color:"#64748b",marginBottom:"4px"}}>
                    <span>작업명</span><span>시작</span><span>종료</span><span>실적(%)</span><span></span>
                  </div>
                  {(draft.tasks||[]).map(t=>(
                    <div key={t.id} style={{display:"grid",gridTemplateColumns:"1.6fr 1fr 1fr 84px 28px",gap:"6px",marginBottom:"6px",alignItems:"center"}}>
                      <input autoFocus={focusTaskId===t.id} value={t.name} placeholder="예) 현황 정리" onChange={e=>updTask(t.id,{name:e.target.value})}
                        onKeyDown={e=>{ if(e.key==="Enter" && !e.nativeEvent.isComposing){ e.preventDefault(); addTask(); } }} style={axInp} />
                      <input type="date" value={t.start||""} onChange={e=>updTask(t.id,{start:e.target.value})} style={axInp} />
                      <input type="date" value={t.end||""} onChange={e=>updTask(t.id,{end:e.target.value})} style={axInp} />
                      <select value={t.actual??0} onChange={e=>updTask(t.id,{actual:Number(e.target.value)})} style={axInp}>
                        {(AX_ACTUAL_STEPS.includes(t.actual??0) ? AX_ACTUAL_STEPS : [...AX_ACTUAL_STEPS, t.actual].sort((a,b)=>a-b)).map(v=><option key={v} value={v}>{v}%</option>)}
                      </select>
                      <button onClick={()=>delTask(t.id)} title="이 작업 삭제" style={{background:"none",border:"none",color:"#c0703a",cursor:"pointer",fontSize:"13px"}}>✕</button>
                    </div>
                  ))}
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
                    <button onClick={addTask} disabled={(draft.tasks||[]).length>=AX_TASK_MAX}
                      style={{padding:"4px 12px",background:"#fff",border:"1px dashed #94a3b8",borderRadius:"6px",fontSize:"11px",color:"#334155",cursor:"pointer",fontWeight:"600"}}>+ 작업 추가</button>
                    <span style={{fontSize:"10px",color:"#94a3b8"}}>작업 {(draft.tasks||[]).length} / {AX_TASK_MAX} · 작업명에서 Enter를 누르면 다음 작업이 추가됩니다</span>
                  </div>
                  <AXGantt tasks={draft.tasks||[]} color={color} />

                  {/* 추진경과 */}
                  <div style={axSec}>📝 추진경과 — 날짜별로 기록하면 저장 시 공유됩니다</div>
                  {(draft.log||[]).length>0&&(
                    <div style={{background:"#fff",border:"1px solid #cbd5e1",borderRadius:"6px",maxHeight:"150px",overflowY:"auto",marginBottom:"6px"}}>
                      {axLogSorted(draft).map(l=>(
                        <div key={l.id} style={{display:"flex",gap:"8px",alignItems:"flex-start",padding:"5px 8px",borderBottom:"1px solid #eef2f2",fontSize:"11px"}}>
                          <span style={{flexShrink:0,fontWeight:"700",color:"#3b4468",background:"#e3e7f5",padding:"0 6px",borderRadius:"6px",fontSize:"10px",lineHeight:"18px"}}>{l.date||"-"}</span>
                          <span style={{flex:1,color:"#334155",lineHeight:"1.5",whiteSpace:"pre-line"}}>{l.text}</span>
                          <button onClick={()=>delDraftLog(l.id)} style={{background:"none",border:"none",color:"#c0703a",cursor:"pointer",fontSize:"12px",padding:0}}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{display:"grid",gridTemplateColumns:"130px 1fr auto",gap:"6px"}}>
                    <input type="date" value={dlogNew.date} onChange={e=>setDlogNew(n=>({...n,date:e.target.value}))} style={axInp} />
                    <input value={dlogNew.text} placeholder="진행 내용을 입력하세요" onChange={e=>setDlogNew(n=>({...n,text:e.target.value}))}
                      onKeyDown={e=>{ if(e.key==="Enter" && !e.nativeEvent.isComposing){ e.preventDefault(); addDraftLog(); } }} style={axInp} />
                    <button onClick={addDraftLog} disabled={!dlogNew.text.trim()}
                      style={{padding:"0 12px",background:dlogNew.text.trim()?"#3b4468":"#94a3b8",border:"none",borderRadius:"6px",fontSize:"11px",color:"#fff",fontWeight:"700",cursor:dlogNew.text.trim()?"pointer":"default"}}>추가</button>
                  </div>

                  <div style={{display:"flex",justifyContent:"flex-end",gap:"6px",marginTop:"12px"}}>
                    {items.some(x=>x.id===draft.id)&&<button onClick={()=>removeItem(draft.id)} style={{marginRight:"auto",padding:"5px 14px",background:"#fff5f5",border:"1px solid #fecaca",borderRadius:"8px",fontSize:"11px",color:"#ef4444",cursor:"pointer",fontWeight:"700"}}>🗑 삭제</button>}
                    <button onClick={()=>setDraft(null)} style={{padding:"5px 14px",background:"#e2e8f0",border:"none",borderRadius:"8px",fontSize:"11px",color:"#475569",cursor:"pointer",fontWeight:"600"}}>취소</button>
                    <button onClick={saveDraft} disabled={!draft.title.trim()||saving} style={{padding:"5px 18px",background:draft.title.trim()&&!saving?color:"#94a3b8",border:"none",borderRadius:"8px",fontSize:"11px",color:"#fff",cursor:draft.title.trim()&&!saving?"pointer":"default",fontWeight:"700"}}>{saving?"저장 중...":"저장"}</button>
                  </div>
                </div>
              )}

              {/* 작성된 과제: 일정계획 → 추진경과 → 세부 내용 */}
              {items.map((it,idx)=>(
                (draft&&draft.id===it.id) ? null : (
                  <div key={it.id} style={{background:"#fff",border:"1px solid #e6e9f1",borderLeft:`5px solid ${color}`,borderRadius:"10px",padding:"14px 16px",marginBottom:"12px"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:"10px"}}>
                      <div style={{minWidth:0}}>
                        <div style={{fontSize:"14px",fontWeight:"800",color:"#111827",lineHeight:"1.4"}}><span style={{color,marginRight:"6px"}}>{idx+1}.</span>{it.title}</div>
                        <div style={{fontSize:"11px",color:"#475569",marginTop:"4px"}}>
                          기간 {it.start||"-"} ~ {it.due||"-"}
                          {axDday(it.due)&&<span style={{marginLeft:"8px",fontWeight:"800",color:axDday(it.due).startsWith("지연")?"#dc2626":"#b45309"}}>{axDday(it.due)}</span>}
                        </div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:"10px",flexShrink:0}}>
                        <span style={{fontSize:"18px",fontWeight:"800",color}}>{axProg(it)}%</span>
                        <button onClick={()=>setDraft({...it,tasks:it.tasks||[],log:it.log||[]})} style={{padding:"4px 12px",background:"#f1f5f9",border:"1px solid #cbd5e1",borderRadius:"6px",fontSize:"11px",color:"#334155",cursor:"pointer",fontWeight:"600"}}>수정</button>
                      </div>
                    </div>

                    <div style={axSec}>세부 내용</div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px 16px"}}>
                      {AX_DETAIL.map(f=>(
                        <div key={f.key} style={{gridColumn:f.full?"1 / -1":"auto"}}>
                          <div style={{fontSize:"10px",fontWeight:"800",color:"#64748b",marginBottom:"2px"}}>{f.label}</div>
                          <div style={{fontSize:"12px",color:it[f.key]?"#334155":"#cbd5e1",lineHeight:"1.55",whiteSpace:"pre-line"}}>{it[f.key]||"-"}</div>
                        </div>
                      ))}
                    </div>
                    <div style={axSec}>📊 일정계획</div>
                    <AXGantt tasks={it.tasks||[]} color={color} />

                    <div style={axSec}>📝 추진경과</div>
                    {axLogSorted(it).length===0&&<div style={{fontSize:"11px",color:"#94a3b8",padding:"4px 0"}}>아직 기록이 없습니다.</div>}
                    {axLogSorted(it).map(l=>(
                      <div key={l.id} style={{display:"flex",gap:"8px",alignItems:"flex-start",padding:"5px 0",borderBottom:"1px solid #f1f5f9",fontSize:"12px"}}>
                        <span style={{flexShrink:0,fontWeight:"700",color:"#3b4468",background:"#e3e7f5",padding:"0 6px",borderRadius:"6px",fontSize:"10px",lineHeight:"18px"}}>{l.date||"-"}</span>
                        <span style={{flex:1,color:"#334155",lineHeight:"1.5",whiteSpace:"pre-line"}}>{l.text}</span>
                        <button onClick={()=>removeLog(it,l.id)} title="기록 삭제" style={{background:"none",border:"none",color:"#c0703a",cursor:"pointer",fontSize:"11px",padding:0}}>✕</button>
                      </div>
                    ))}
                    <div style={{display:"grid",gridTemplateColumns:"130px 1fr auto",gap:"6px",marginTop:"8px"}}>
                      <input type="date" value={qv(it.id).date} onChange={e=>setQv(it.id,{date:e.target.value})} style={axInp} />
                      <input value={qv(it.id).text} placeholder="진행 내용을 기록하면 바로 공유됩니다 (Enter)" onChange={e=>setQv(it.id,{text:e.target.value})}
                        onKeyDown={e=>{ if(e.key==="Enter" && !e.nativeEvent.isComposing){ e.preventDefault(); addQuickLog(it); } }} style={axInp} />
                      <button onClick={()=>addQuickLog(it)} disabled={!qv(it.id).text.trim()}
                        style={{padding:"0 12px",background:qv(it.id).text.trim()?color:"#94a3b8",border:"none",borderRadius:"6px",fontSize:"11px",color:"#fff",fontWeight:"700",cursor:qv(it.id).text.trim()?"pointer":"default"}}>기록</button>
                    </div>

                    {it.updatedAt&&<div style={{fontSize:"9px",color:"#94a3b8",marginTop:"8px"}}>수정 {it.updatedAt}</div>}
                  </div>
                )
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── ReqSection ─────────────────────────────────────────────────
function ReqSection({ name, reqData, setReqData, partColor }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft]     = useState("");
  const text = reqData[name]||"";
  if(!text.trim()&&!editing) return (
    <div style={{marginBottom:"8px"}}>
      <button onClick={()=>{ setDraft(text); setEditing(true); }} style={{fontSize:"9px",color:"#6b76b8",background:"none",border:"1px dashed #a3acd9",borderRadius:"4px",padding:"3px 10px",cursor:"pointer"}}>+ 팀장 요청사항 추가</button>
    </div>
  );
  return (
    <div style={{background:"#fff3e0",border:"1px solid #a3acd9",borderLeft:"3px solid #6b76b8",borderRadius:"5px",padding:"8px 12px",marginBottom:"8px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"5px"}}>
        <div style={{fontSize:"9px",color:"#b8650a",fontWeight:"700"}}>📋 팀장 요청사항</div>
        {!editing
          ? <button onClick={()=>{ setDraft(text); setEditing(true); }} style={{fontSize:"9px",color:"#6b76b8",background:"#ffe0b2",border:"none",borderRadius:"6px",padding:"2px 8px",cursor:"pointer",fontWeight:"600"}}>수정</button>
          : <div style={{display:"flex",gap:"4px"}}>
              <button onClick={()=>setEditing(false)} style={{fontSize:"9px",color:"#5b6491",background:"#e6e9f1",border:"none",borderRadius:"6px",padding:"2px 8px",cursor:"pointer"}}>취소</button>
              <button onClick={()=>{ const next={...reqData,[name]:draft}; setReqData(next); dbSet('req','all',{[name]:draft}); setEditing(false); }}
                style={{fontSize:"9px",color:"#fff",background:partColor,border:"none",borderRadius:"6px",padding:"2px 8px",cursor:"pointer",fontWeight:"700"}}>저장</button>
            </div>
        }
      </div>
      {!editing
        ? <div style={{fontSize:"10px",color:"#5a3a0a",lineHeight:"1.8"}}>{text.trim().split("\n").filter(l=>l.trim()).map((line,i)=>(<div key={i} style={{display:"flex",gap:"5px",marginBottom:"2px"}}><span style={{color:"#6b76b8",fontWeight:"700",flexShrink:0,minWidth:"14px"}}>{i+1}.</span><span>{line.trim()}</span></div>))}</div>
        : <textarea value={draft} onChange={e=>setDraft(e.target.value)} rows={5} style={{width:"100%",padding:"6px 8px",border:"1px solid #a3acd9",borderRadius:"4px",fontSize:"10px",color:"#1b1f4b",background:"#fafbff",resize:"vertical",boxSizing:"border-box",fontFamily:"inherit",outline:"none",lineHeight:"1.7"}} />
      }
    </div>
  );
}

// ── WorkPanel ──────────────────────────────────────────────────
function WorkPanel({ name, partColor, workData, setWorkData, reqData, setReqData }) {
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [editIdx, setEditIdx]     = useState(null);
  const [filterState, setFilter]  = useState("진행중");
  const [detailIdx, setDetailIdx] = useState(null);
  const [searchQuery, setSearch]  = useState("");
  const tasks = workData[name]||[];
  const today = new Date().toISOString().slice(0,10);
  const effState = t => (!t.상태||t.상태==="진행중")?"진행중":t.상태;

  const saveTask = () => {
    if(!form.업무.trim()) return;
    setWorkData(prev=>{
      const list=[...(prev[name]||[])]; const now=new Date().toISOString().slice(0,16).replace("T"," ");
      if(editIdx!==null){ const pt=list[editIdx]; list[editIdx]={...form,이력:[...(pt.이력||[]),{시각:now,변경전상태:pt.상태,변경후상태:form.상태,메모:form.리뷰}]}; }
      else { list.push({...form,접수일:form.접수일||today,이력:[{시각:now,변경전상태:"",변경후상태:form.상태,메모:form.리뷰||"신규 등록"}]}); }
      const next={...prev,[name]:list}; dbSet('work',name,{tasks:list}); return next;
    });
    setForm(EMPTY_FORM); setShowForm(false); setEditIdx(null);
  };
  const addLog=(idx,memo)=>{ setWorkData(prev=>{ const list=[...(prev[name]||[])]; const t=list[idx]; const now=new Date().toISOString().slice(0,16).replace("T"," "); list[idx]={...t,이력:[...(t.이력||[]),{시각:now,변경전상태:t.상태,변경후상태:t.상태,메모:memo}]}; const next={...prev,[name]:list}; dbSet('work',name,{tasks:list}); return next; }); };
  const changeStatus=(idx,ns)=>{ setWorkData(prev=>{ const list=[...(prev[name]||[])]; const t=list[idx]; const now=new Date().toISOString().slice(0,16).replace("T"," "); list[idx]={...t,상태:ns,완료일:ns==="완료"?today:t.완료일,이력:[...(t.이력||[]),{시각:now,변경전상태:t.상태,변경후상태:ns,메모:`상태 변경: ${t.상태} → ${ns}`}]}; const next={...prev,[name]:list}; dbSet('work',name,{tasks:list}); return next; }); };
  const deleteTask=i=>{ setWorkData(prev=>{ const list=[...(prev[name]||[])]; list.splice(i,1); const next={...prev,[name]:list}; dbSet('work',name,{tasks:list}); return next; }); };
  const startEdit=i=>{ setForm({...tasks[i]}); setEditIdx(i); setShowForm(true); };
  const filtered=(filterState==="전체"?tasks:tasks.filter(t=>effState(t)===filterState)).filter(t=>!searchQuery.trim()||t.업무.includes(searchQuery)||(t.요청부서||"").includes(searchQuery)||(t.리뷰||"").includes(searchQuery));
  const counts=상태목록.reduce((acc,s)=>{ acc[s]=tasks.filter(t=>effState(t)===s).length; return acc; },{});

  return (
    <div style={{width:"50%",display:"flex",flexDirection:"column",background:"#f8fafc",borderLeft:"2px solid #7585de"}}>
      {/* 헤더 - 남색 계열, 요청사항/검색/필터 포함 */}
      <div style={{padding:"12px 20px",borderBottom:"1px solid #e5e7ef",background:"#fff",flexShrink:0}}>
        <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1.5px",textTransform:"uppercase",marginBottom:"2px"}}>2027 개인별 업무현황</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"8px"}}>
          <div style={{fontSize:"14px",fontWeight:"700",color:"#1f2540",display:"flex",alignItems:"center",gap:"6px"}}>
            <span style={{fontSize:"16px"}}>📌</span> 업무 현황
          </div>
          <button onClick={()=>{ setForm({...EMPTY_FORM,접수일:today}); setEditIdx(null); setShowForm(v=>!v); }} style={{padding:"4px 12px",background:showForm?"#6b7385":"#4f5ba6",color:"#fff",border:"none",borderRadius:"8px",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>{showForm?"✕ 닫기":"+ 신규 업무"}</button>
        </div>
        <ReqSection name={name} reqData={reqData} setReqData={setReqData} partColor="#4f5ba6" />
        <div style={{position:"relative",marginBottom:"6px"}}>
          <input value={searchQuery} onChange={e=>setSearch(e.target.value)} placeholder="업무명, 요청부서, 리뷰 검색..." style={{width:"100%",padding:"5px 28px 5px 8px",border:"1px solid #e3e6ee",borderRadius:"6px",fontSize:"11px",color:"#1f2540",background:"#fff",boxSizing:"border-box",outline:"none"}} />
          {searchQuery&&<button onClick={()=>setSearch("")} style={{position:"absolute",right:"6px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#94a3b8",fontSize:"13px"}}>✕</button>}
        </div>
        <div style={{display:"flex",gap:"4px",flexWrap:"wrap"}}>
          {["전체",...상태목록].map(s=>{ const cnt=s==="전체"?tasks.length:(counts[s]||0); const isA=filterState===s;
            return <button key={s} onClick={()=>setFilter(s)} style={{padding:"2px 8px",borderRadius:"8px",cursor:"pointer",fontSize:"9px",fontWeight:isA?"700":"400",background:isA?(s==="전체"?"#dfe3f7":(상태배경[s]||"#dfe3f7")):"#f3f4f8",border:isA?"none":"1px solid #e3e6ee",color:isA?(s==="전체"?"#2f3764":(상태색[s]||"#2f3764")):"#4b5563"}}>{s} ({cnt})</button>; })}
        </div>
      </div>

      {showForm&&(
        <div style={{padding:"14px 18px",borderBottom:"2px solid #5b7db5",background:"#f0f9ff",flexShrink:0}}>
          <div style={{fontSize:"10px",color:"#3f5c94",fontWeight:"700",marginBottom:"8px"}}>{editIdx!==null?"✏️ 업무 수정":"📝 신규 업무 등록"}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"6px",marginBottom:"6px"}}>
            <div style={{gridColumn:"1/-1"}}><div style={{fontSize:"9px",color:"#64748b",marginBottom:"2px"}}>업무내용 *</div><input value={form.업무} onChange={e=>setForm(p=>({...p,업무:e.target.value}))} placeholder="업무 내용을 입력하세요" style={{width:"100%",padding:"5px 8px",border:"1px solid #93c5fd",borderRadius:"4px",fontSize:"12px",color:"#1e293b",background:"#fff",boxSizing:"border-box",outline:"none"}} /></div>
            <div><div style={{fontSize:"9px",color:"#64748b",marginBottom:"2px"}}>요청부서</div><input value={form.요청부서} onChange={e=>setForm(p=>({...p,요청부서:e.target.value}))} placeholder="예) 품질팀" style={{width:"100%",padding:"5px 8px",border:"1px solid #cbd5e1",borderRadius:"4px",fontSize:"11px",color:"#1e293b",background:"#fff",boxSizing:"border-box",outline:"none"}} /></div>
            <div><div style={{fontSize:"9px",color:"#64748b",marginBottom:"2px"}}>진행상태</div><select value={form.상태} onChange={e=>setForm(p=>({...p,상태:e.target.value}))} style={{width:"100%",padding:"5px 8px",border:"1px solid #cbd5e1",borderRadius:"4px",fontSize:"11px",color:"#1e293b",background:"#fff",outline:"none"}}>{상태목록.map(s=><option key={s}>{s}</option>)}</select></div>
            {["접수일","목표일","완료일"].map(k=><div key={k}><div style={{fontSize:"9px",color:"#64748b",marginBottom:"2px"}}>{k}</div><input type="date" value={form[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{width:"100%",padding:"5px 8px",border:"1px solid #cbd5e1",borderRadius:"4px",fontSize:"11px",color:"#1e293b",background:"#fff",boxSizing:"border-box",outline:"none"}} /></div>)}
            <div style={{gridColumn:"1/-1"}}><div style={{fontSize:"9px",color:"#64748b",marginBottom:"2px"}}>Review / 특이사항</div><textarea value={form.리뷰} onChange={e=>setForm(p=>({...p,리뷰:e.target.value}))} placeholder="진행 특이사항, 결과 등" rows={2} style={{width:"100%",padding:"5px 8px",border:"1px solid #cbd5e1",borderRadius:"4px",fontSize:"11px",color:"#1e293b",background:"#fff",boxSizing:"border-box",resize:"vertical",fontFamily:"inherit",outline:"none"}} /></div>
          </div>
          <div style={{display:"flex",gap:"6px",justifyContent:"flex-end"}}>
            <button onClick={()=>{ setShowForm(false); setForm(EMPTY_FORM); setEditIdx(null); }} style={{padding:"5px 14px",background:"#e2e8f0",border:"none",borderRadius:"8px",fontSize:"11px",color:"#475569",cursor:"pointer",fontWeight:"600"}}>취소</button>
            <button onClick={saveTask} style={{padding:"5px 16px",background:"#5b7db5",border:"none",borderRadius:"8px",fontSize:"11px",color:"#fff",cursor:"pointer",fontWeight:"700"}}>{editIdx!==null?"수정 저장":"등록"}</button>
          </div>
        </div>
      )}

      <div style={{flex:1,overflowY:"auto",padding:"12px 16px"}}>
        {filtered.length===0&&<div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",marginTop:"40px"}}>{filterState==="전체"?"등록된 업무가 없습니다":`${filterState} 업무가 없습니다`}</div>}
        {[...filtered].reverse().map((t,fi)=>{ const realIdx=tasks.indexOf(t); const es=effState(t); const bc=상태색[es]||"#5b6491"; const bg=상태배경[es]||"#e6e9fb";
          return (
            <div key={fi} onClick={()=>setDetailIdx(realIdx)}
              style={{background:"#fff",border:"1px solid #e2e8f0",borderLeft:`4px solid ${bc}`,borderRadius:"7px",padding:"9px 11px",marginBottom:"7px",cursor:"pointer",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}
              onMouseEnter={e=>e.currentTarget.style.boxShadow="0 3px 10px rgba(59,130,246,0.15)"}
              onMouseLeave={e=>e.currentTarget.style.boxShadow="0 1px 3px rgba(0,0,0,0.06)"}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"4px"}}>
                <div style={{fontSize:"12px",fontWeight:"600",color:"#1e293b",flex:1,lineHeight:"1.4",marginRight:"6px"}}><span style={{color:"#94a3b8",fontWeight:"700",marginRight:"5px",fontSize:"11px"}}>#{realIdx+1}</span>{t.업무}</div>
                <div style={{display:"flex",gap:"4px",flexShrink:0}} onClick={e=>e.stopPropagation()}>
                  {(t.이력||[]).length>0&&<span style={{padding:"2px 6px",background:"#f1f5fb",borderRadius:"6px",fontSize:"10px",color:"#5b7db5",fontWeight:"700"}}>이력 {(t.이력||[]).length}</span>}
                  <button onClick={e=>{ e.stopPropagation(); startEdit(realIdx); }} style={{padding:"2px 6px",background:"#f1f5f9",border:"none",borderRadius:"6px",fontSize:"10px",color:"#475569",cursor:"pointer",fontWeight:"600"}}>수정</button>
                  <button onClick={e=>{ e.stopPropagation(); deleteTask(realIdx); }} style={{padding:"2px 6px",background:"#fff5f5",border:"none",borderRadius:"6px",fontSize:"9px",color:"#ef4444",cursor:"pointer",fontWeight:"600"}}>삭제</button>
                </div>
              </div>
              <div style={{display:"flex",gap:"5px",flexWrap:"wrap"}}>
                {t.요청부서&&<span style={{fontSize:"9px",background:"#f1f5fb",color:"#5b7db5",padding:"1px 6px",borderRadius:"6px"}}>{t.요청부서}</span>}
                {t.접수일&&<span style={{fontSize:"9px",color:"#94a3b8"}}>접수 {t.접수일}</span>}
                {t.목표일&&<span style={{fontSize:"9px",color:"#94a3b8"}}>목표 {t.목표일}</span>}
                {t.완료일&&<span style={{fontSize:"9px",color:"#4a7c59"}}>완료 {t.완료일}</span>}
                <span style={{fontSize:"9px",fontWeight:"700",color:bc,background:bg,padding:"1px 6px",borderRadius:"6px"}}>{es}</span>
              </div>
              {t.리뷰&&<div style={{fontSize:"10px",color:"#475569",lineHeight:"1.4",marginTop:"4px",background:"#f8fafc",padding:"4px 7px",borderRadius:"4px"}}>{t.리뷰}</div>}
              <div style={{fontSize:"9px",color:"#94a3b8",marginTop:"4px"}}>클릭하여 상세 이력 보기 →</div>
            </div>
          );
        })}
      </div>
      {detailIdx!==null&&tasks[detailIdx]&&<DetailModal task={tasks[detailIdx]} taskIdx={detailIdx} partColor="#5b7db5" onClose={()=>setDetailIdx(null)} onChangeStatus={(idx,s)=>{ changeStatus(idx,s); setDetailIdx(null); }} onAddLog={(idx,memo)=>{ addLog(idx,memo); setDetailIdx(null); }} />}
    </div>
  );
}

// ── Bar ────────────────────────────────────────────────────────
// 목표 실적 저장 컬렉션 (2026 앱은 'goals', 2027 앱은 'goals2027' → 2026 실적 보존)
const GOALS_COL = 'goals2027';
// ── 2027 품질팀 조직 구성 (TO=정원, PO=현원) ──────────────
const PHOTOS = {"장성수": "data:image/jpeg;base64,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", "김성진": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUEBAQEAwUEBAQGBQUGCA0ICAcHCBALDAkNExAUExIQEhIUFx0ZFBYcFhISGiMaHB4fISEhFBkkJyQgJh0gISD/2wBDAQUGBggHCA8ICA8gFRIVICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICD/wAARCACUAHQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7HP3abTj0ptYspBRRg1HPPHawtLKwVQMkmgYryxxxl3YKB61z+oeMdG04A3F0i54615T8RPjFounRz2lndCW5XjYpr5r8T+O9R1u58xJGRT91Q1OwH2pqPxQ8K6dZm4k1CM4GdoPNcdH+0N4SmnVBMACcZr4nlmu7ieR7i+dWPQbsioJFjt4/mYvjuO9OwH6OaP8AEDw7rCoYNSi3OOAWHNdVFIsy70YMp7ivy9sdVv7S8Se1vpYGT7nzHivpn4O/Gq4heHQ/E9znf9ydj1pWA+rfakrnoPGnhm4GYtWgbkDhxW+rK6hlIIIyCKQDqctNpy0CZnzD981FE3+uaitCTQPSm0pORSYzWbKQ13KRljgADJJr5T+PPxkuIp5PDfhq82zLxLIv8Ne5/FTxVB4T8B317cNsDIVVh2JFfnPqN++oXM11PKZJZ3Lbj6dqpDJ5p55pJLu7uTLcyckk9aLdGuCCAUdB1z1rP5EQUvlx0FbVhJFHAxnOcjkCnYm5n/Z5Y5TI/wAwJ9aekrh2Pk+bu9e1XJY4UjSVcshPyp61CYjO2VQox/hpNpF2uZ93IqTfLgH09KVNRuGKRuxK9sHBH41oReFdQuiWSFyTznFZ1zpV5ZFY2Qgg9PWkpX0DlaNfSb6+tGkkivpwiOHcbyenSvtX4IfEj/hLrGa1u583USqoQ9QBXxDCjrZu6cB/vGu8+DXiw+GfH1vfSv8AKriMpnAbPFDQj9D6ctRQv5sEUo6SIH/PmpRxSE9jPm/1zUUTf61qK0JL1AzniilBx19ajqWz5Y/as1m5S0tNERysM3LV8fvgx7GbLCvrX9rG5hiawRlHmt9018fG5Jk5FUkBejlwNq/MR3q3Bd+U3Pfrms+IEnESMxPoM1p6XplzqV4sHltGCeSRiiUlFFQpuT0NqxL3UqKke/04r0bwx4HutYdbkwlEB5JFd18P/hxpa2Mcl1tdsA17Lp9ho+lW5CoiJGOnSuGdVHfCi1ujhLHwbBYaeAYlJC8nFeBePEtLLW5bZ0C7s7a+n9T8c+FoGmtJLoCQcYAzXzB8VjBc6xHe2x3RJnJ+tKlN813saV0uSyOFuL1Y9HFoq4djy1ZkFw0Gp2c0RKv5yZx35pk8mIYyed3T2ogXdLC+z5vPRV/E13Jpnlu99T9Q/CF0bzwbpdyX374EGfwreNc54K0+TSvA+k2MxzIkCs34iujBzSIM+b/Wmiib/XNRViL1KPekHWlf7vvUrcpnzB+1n4eE/haHXhN81ucBK+WfCvgDUfEcSXCSGKM4J4r7t+O+lWmqfDG5hvMkDkfWvK/hjo1pD4TtAIQrvlWPtXPUqSivdOvDQ5nqcv4e8L+C/C6xLrJWWQDOAu6tUXHwz1WfydIlCXBOMbcc16DceAYoJJLqzshcNP8AfDnNVrT4T6LEpml08QM53MFPeuLncl7256iST90qaDbvZXItonLIOhFXfEBuD+7DMFPUjtXS6fo8NtNHFCuETgZ5qbU9LW4eSHcFLDGfasZRNVI8ilvvhvos4bxHqKxzv0HXNN1HRPA/ibTWfSmWWGXplsH8q3774LaBqcg+16W11ErbgxfnNX1+FlhDe2d1Z2r2TWwxw3DD6Vo2lBWZgo3nqfPXj34cnRdHW9soSY05OOa4Pwrp97r3iTTNAsl3XFxcI6464U5NfaniLRLe40CewmUPmFjk+oFeHfsy+B7nUPi/c+IZWEUWiSOpRv489MV2UHeOpxYmnyvQ+4bOMx2NsjfeSFEP1AqytNU53DHenAYrpZ5/Qz5v9c1FE3+uaitCS8OtOIzTacDmoKOW8caUmq+Fbu3kIChSea8Y8H7La1SAHCRuRXv+tKG0W6VuhQ/yr5wSVrGeRY/u7zj865KjPRwb1PY7K6jMAy3SqOqa3bx/uhIN3pXG6brE8q+Xk1S1a0nuiWhkKyjoa4nsesoq53Wk3Mc02WkX86m1GaGO5LZGfrXh73fiXSL8tudoye1WEuPF2pais6Oy256g1GouRXue4afrmnsnl+YAw7VpXNxDJb7g4NebadpjpaiV2Pm96ttqU0EflsSQK09URKmr3iyzrLB0cK3JRhXJfBvwxqll44uNUt3KWAZvOUdHJ6VpyXj3DbMctkCvUfAWkf2XoAZxiSY5YV00b38jgxErRaZ1i5Bb0zxT6KK7meUzOm/1zUUTf65qKsRepVpKKz6ljbiFLi3eJxlWGDXh/jnQI9HvIpII/wBy5yfavdB92uV8a6SNU0GVFXLqMg1nUhdG1GfLNHk2m2yGLzkPOM4riNR8ZXdp4hk08wMpB4JHFddod6Le8azn4KnGDU/iDw/Yaj/pIhUS/wB4CvN62Pei77HM2+sXt4SZoVZRWhJrl5bbUSFQO4FJY6VDaMQ8TNmr39jR3N2JkjK9jmmW/MzLHxpcXGpizjt22k4JxXV3CDaGkGCwzVux0KwtItwhXd1LY5rP1W6SN1XPA4p76GLly7Frw7pp1HxJb2+P3YyXPpXtdrAlvAsSDheK4f4eaXLb2M2o3C4a5+5kdK71etehTjZHjYifNJ2HDpRQKK1OUzpv9c1FE3+tairEXqKKAM1mywpkkayROjDIIqTbTZGEcbsxwMU+gHzH4nf7D45v9nyhT8oFaek69HMVhmP51heM5fN8c3zKQUzwRWdCSpDJwRXkP4me9SfuI9itVsGiBIU5ouWsoAWUqMda8xi1e8iQKHOBUU2qXk5OZDinc0dzstS8QRINkLdKxdIl/tjxPa283KM2a5smRjlianstZTw7dJrEq7kgYZHrTjuYVPhZ9UwRRwW8cMahVVQABU4IrH8P65a+INDttTtThZFGV9K1q9RaJHidR4pDQOlLTJZnTf600UTf65qKsRexSjinU1u2ePc1BQ7Ncv461gaP4Su7gHDlCF+tXNZ8TaJoUZbU7+OE4yF3da8M8bePm8TKdNhjItJD+6fscVcY3C55rZancX7s92CJy5JJ7it63J71hyWUitM8Cl5Y8fMOlaWmXXnKA3DDgivNr0nCTdtD1qFROKVzZWINThbjBxUsKHbk1IR6Cuc6rlCSLBwKraxp/wBp0UxEfedf51trblgWx0GabPBefZ7eSKISQzn5v9jFdGHpOpJGFeoqcT0D4Y366Xqc2hTkiOZFMB7dOa9dGMkeleB6VqVvYapbrd8Aj/Q5/wC8e4rsfD3xd8OahqN7o2p3K2V9YkB95xvzXpzg0zxea+p6cKKrWl9a3tutxaTpNE4+VlOc1YUkjnrWYjPm/wBc1FE3+uairA808X/Hjwj4YIiS5W7kYcbTnFeD+L/2nddvVe10aDyom/jHavnV55HbdJI0jHuxzUbZPNXyom56Fp+teIvH3iVI9U1KSQZ3Y3HgV7gk1rd6bbadY2ez7EuHlI614F8M5QniyJScFuB719KX6w6Xb6dAy+X9oyXIH5ZreCQN3MASH7JOYlEKxcYP8dUPKW3RAg/ezcqBXRS2gNuybQzznJOegqlHZxpeC4BLpGOWPr7VdWEakbNDhLkd0ySz+3wxgXkBjDfdJ71pJg4z0rD/ALZvNSvCk867VOIoR1xU17qSQRTsrYaNcbfU15M8Jd2R6kcWlE6JoZvLKbdhblW7MKoSTSPqENrbXJRn6x9sDrXOaB44a5ibRL5GlmgJMUgHrXU2Cxq4nuYC0d0QGmHWE9h+NejQpKkrHn1arqO5qiGzmjtUuF/0QuPJPeFgefzr5h+Ll1Mvxj1l4i1uQqAbDjPvX1Xe2VvbeHdXu57hVuI5It8QPQZGCK+UPjBLHN8WdTliIKtFHyPpVzVzK9i74P8AjH4v8J3ERjvXubePpEx6Cvp7wN+0f4b8QXFppuqEWt5MPmc8BTXwuTkYpYi0TqVJU7hyvB/OsGh3P1MguIb+Fbq0cTQvyrjoaK5f4NM0nwj0R3JYmLqTk0VIz82j2obpRRVsg2fCcskPizTWjYqTIOn1r63v2N1fvHPh1SAFQe3FFFbR2AxtILXNoskzFmhZgh9Ky5r65lnu4Wk+SD7gHaiitFuEdzkYHdWv9TVyLmE4Rs9KvRyPceH5buVi0odfm+poorL7RT2NLZHp+r2r2sao0ijccda9WhgiiutDtEQeTqCs86n+IjpRRWxmjhLe7uLz4g6tp1xKz20oO9CeDt6V82+MpZJfG+ptIxYhtoJ9AeKKKzkUc+OtO/jX/eFFFYSGj9Gvg07D4SaIAf8AllRRRUFH/9k=", "김효진": "data:image/jpeg;base64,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", "류지수": "data:image/jpeg;base64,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", "박성준": "data:image/jpeg;base64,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", "박정호": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAUEBAQEAwUEBAQGBQUGCA0ICAcHCBALDAkNExAUExIQEhIUFx0ZFBYcFhISGiMaHB4fISEhFBkkJyQgJh0gISD/2wBDAQUGBggHCA8ICA8gFRIVICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICD/wAARCACUAHQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD7GgXEQqWmRf6sU+gAooooAKa7BUJJAHqap6lqVrpllJeXUojjQZJJr568f/GlnSWx0N8Y48wUCufQNxq9hbRO8lzGoXr81cw/xK8NJdtbm+j3L718YX3jTxNdCRJtUkZZDyAay4mnZjKZZGJ/2qBXPvXT/GeiahIFgvYyfTcK6CG4imwY5FYH0Nfn9YanqFjMsltPIjDod1ejeHPinrumXEfmXBniXqpoC59hUVxHgvx7pnii0AjmVbkDlCa7YMCM0FC0HpRQelAGXOT5zUUk/wDr2ooA0ov9WKfTIv8AVin0AFIxwuaWqWqzm20i6nHVI2I/KgD5t+OnxC3Xx0DTrglE4cg9a+eJ7xpW2k1r+L55b/xVeTyMcmRuv1rJt7JpJVA5z2qWyd3YjDjvUouWA6YFbcnhfUBa+csTMOuMVmyaJqCxbxbufbFTzor2UiuLwq1TLqPZRzVFkKFlkUqV6gjFNLooDD7w6imncyeh1WheJtQ0bUI7uznaORGB4PUV9mfDvxpa+MdBS5iYfaIlAmT0NfBSTkt8o5r3b9nnX3tfGx0gvgXqk7foKsabPrag9KQHOfrSnpQaGVP/AK9qKJ/9e1FAGlH/AKsU+mR/6sU+gAqhrEZl0W8jAyTGf5Vfpki7kK+vFAH5+eILZz4purZ0Ik8w4H41a07SriK+gcwFsHla9V8aeFYD8Xt0MP7pTkj+8a6G68OLbOLiKzy5H3cVyVaj6HZRop6k2k3GgtpMVtcQAS4GcituHQNDKfaY4UKuPnJFcXbXUzX5t7jTDCidXx1rqf7VEOlBhZkQngNXI6jO5QT0OK8beEvCF5avLbMIrwdAo6mvI7nwRdraTzxuWKnpjrXsGrXEdtfRn7A1yZeRjtWjp1vDcWrObbauRlTQqrRlUw0W9D5rvNMvdKmjN1EUD9M16r8A7Frj4pafeh8eSjgr65FaXxX0aA6Lb3cMYDIQAPXNdb+z54Lu9Pv7jWr+Mo20eWD6EV6FKakjzqlNxdj6PXofqaU9KBQelbGZlT/69qKJ/wDXtRQBpR/6sU+mR/6sU+gAppPHNOpCOKAPL/EmjGbxjHqKDCjrxXQwQRTxBmQFgK0tZtGceYo4HWs60lCIVNedUumz1KL9zQoTaPbMzO0Chj7VBe6ZbR6fHEsQ8kdRVy/ludrtCMkDj3rmJte1NoWsprI7gevrXMdUU9DWtdF09x57wKXHrUc+lWqBhHEAfQU3SbqcorTDaD1BrSnYJ+8zxUs22uzgfEvh1tavdN0+Rc2+7c49cdK9g8O2iWumxIsYTChcAelc9YWjXN5FLjIz19K7iKPy41UdBXfQWh5OJlbQloPSgUHpXacJlT/69qKJ/wDXtRQBpR/6sU+mR/6sU+gAooooAinjWWJkPcVxNzugu5Ix1B4ruiOa5DxNEtvILpeN3WuXERvG6OvDT5ZWZz17LqzzILYYTuaw7qTVxcHDBj6Y611NpqEDR4ZwKhmNs8oZSMivPZ7kKij0MawXVpJw042x+ldAw3RiNuSeKja8hWLC4BFTaW8VzfJvYBc96cYOTsjCvVVm0dZpNmtvZJlfmNao6VDH0Cjpipq9aEeWNjwZNyd2FB6UUHpVkmVP/r2oon/17UUAaUX+rFPqOI4jFK0iqMkgfWgB9Jms671nT7QEzXMa4/2q4TxP8WvD+iWjmOdZJV7A0EtnpEsscSF5GCqOpNeWap4ot9Z8VXGk20weKL0rxLxR8cNZ1qRorBjBAeOO9Z/wr1p28eBL2Usbo/eY1MldNFQlZo9purK5V2MLEYqmo1EHGTXczWbW0h81d0TchqgFnF5obb8p6V5cqbR7kGpLQ5mO1u2XczHNReI5bnSPCNzqMMpR4HVs+3eutaNeUjTLVw/xjvItI+GU2nyHF1fEEeoxW2HVpHPiJqEbHqfg/wAVWPibQbe7tpVMmwB1zyDiunBr4P8AB3jvU/CN0kltMxiONyZ4r6G8L/HDSL/y49RYQuRyTXonkuR7ZQelZGmeIdK1SATWt3GwboM1qh1YfKQfpSGjMn/17UUTn9+1FAzC8ceKm8KeHTqCjJFfPOsfGbW7p28mQoD0xXqPx6kK+ASAepFfJjS5UZ9KZk3dnR6p451u8dnlvJMema5G4vbi+ctNKz89zUM8pY7B3pqrgU2hEobgYFaGk6lLpmr219GcNG45rNBxSbiBn05pdQPvvwreweI/ClpcMQ2UGfyqlqUE9jdsgGY/4a4T4C66s3g6SKeT/UqTyelN8TeOZtTvkn047ZLEsrR/89BWVSKO2hUkj07SraMQR3TENu/HFfLvx58SvqvjYaZG+YbL0ru/DvxDm07V5ba8kZrC6RirH/lm2K+ffEeptqnia9vn5M0jYPsDWipqKMKtXmlZmT5hHWpIrh942kg+oqIiiPiQU0YXOr0nxhrWkyD7PeSBfTNereDfjFrTalbWV1IXWRgvNeDA5rd8Kuf+Eo08H/nqv86bQJ6n3cZN6o/99Q350VFH/wAetv8A9cl/lRUm1zyv9oCQp4JVfcV8mTvtjBHoK+qv2hpCPCkcfrXyfISQAT2oMnuRoNxzUlMQYqRvu1YDCeaTdxiko561PUD174N61LDNf6VuIE6ED24rQuTLbrJb4IvllIQj+IE96828Gax/Y/iaG5Y4TB3fWvS1ulvsXVuwM82WllPSADp+dTM6sP1L/jmxstH+HscxULdzqCMdQe9eBFy8i5/Ou28a+LZtZsbOwLlvs5KsfWuIX72K1eqOSS94fQB82aYT849KevWpQiQGtvwsf+KqsP8Arqv86xBW14WP/FVaf7yr/Omxo+8If+PS3/65L/KiiLi0t/8Arkv8qKgs8U/aKnZdFt4ccNXy8VBUfSvqD9oiGWTTrTahbHoK+afsdzj/AFL/AJUCkVAuKU4xirP2O4/54v8A98002dwBkwuB9KsixSI5pQOcVYa3cD7j/wDfNNETD+B/yoZQxRhhg4r1TTpbe58HRWsTeRBGpN3L3l9AK8u8sg/cf/vmuy0K5gXwretqLssdoMRRY5lJrNq5tTko3Zx980cl07xfcJIFV14YGpyjMkjBHAzkDHY1F5ZJxtf8qtGEndjVBJye9Sgd6UIf7j/lT9h/uP8AlTEMrZ8Lf8jVp3/XVf51jsrDkI/5Vs+GQ/8AwlGnnY3+tXt70AfeCf8AHtb/APXJf5UUJj7Nb/8AXJf5UVBqhdR0PS9aSJNStVuAOzCqJ+H3hL/oDw/lRRTQpCf8K+8I/wDQHh/KkPw88IMu1tGhIPtRRVEojPw08FnrokP5Un/CsvBX/QDh/KiikMQ/DLwSR/yA4fyqGb4Y+CjJF/xJYsZ6djRRSE9h7fDLwUcj+xIefaox8L/BGf8AkCQ/lRRVEIH+GXgoIcaJD+VV5fhr4MWMkaNF+VFFAyo/w58HheNHi/KqS+BfC9rqEMsGlxo6sCCBRRQB3FyxjlCLwqqABRRRUGx//9k=", "박찬우": "data:image/jpeg;base64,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", "박형건": "data:image/jpeg;base64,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", "배춘호": "data:image/jpeg;base64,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", "이정호": "data:image/jpeg;base64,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", "이희윤": "data:image/jpeg;base64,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", "임병근": "data:image/jpeg;base64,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", "장효린": "data:image/jpeg;base64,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", "정경주": "data:image/jpeg;base64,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", "조성우": "data:image/jpeg;base64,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", "한진헌": "data:image/jpeg;base64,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"};
const ORG27 = {
  QC:  { desc:"현장품질점검", to:9, roster:[
    {name:"박정호",role:"건축"},{name:"박찬우",role:"건축"},{name:"이정호",role:"건축"},{name:"김효진",role:"건축"},
    {name:"한진헌",role:"기계"},{name:"류지수",role:"전기"},{name:"배춘호",role:"인프라"},{name:"이희윤",role:"ISO"},
    {vacant:true,role:"건축"} ]},
  BS:  { desc:"현장 BS 점검 및 입주초기 관리", to:4, roster:[
    {name:"김성진"},{name:"박성준"},{vacant:true},{vacant:true} ]},
  AS:  { desc:"준공 단지 AS 관리", to:2, roster:[
    {name:"조성우"},{name:"정경주",note:"휴직"} ]},
  소송:{ desc:"준공 단지 하자소송 및 분쟁 관리", to:3, roster:[
    {name:"장효린"},{name:"박형건"},{name:"임병근"} ]},
};
// 조직도 표시용 그룹 (데이터 키는 BS/AS 그대로 유지, 화면에서는 CS로 묶음)
const ORG_GROUPS = {
  QC:  { keys:["QC"], desc:"현장품질점검" },
  CS:  { keys:["BS","AS"], desc:"BS 점검·입주초기 관리 및 준공 단지 AS 관리" },
  소송:{ keys:["소송"], desc:"준공 단지 하자소송 및 분쟁 관리" },
};
const ORG_GROUP_KEYS = Object.keys(ORG_GROUPS);
const groupColor = g => MEMBERS[ORG_GROUPS[g].keys[0]].color;
const groupTo = g => ORG_GROUPS[g].keys.reduce((a,k)=>a+ORG27[k].to,0);
const groupRosterRaw = g => ORG_GROUPS[g].keys.flatMap(k=>ORG27[k].roster.map(r=>({...r,_pk:k,role:r.role})));
const groupRosterOrdered = (g, orderMap) => {
  const items = groupRosterRaw(g).map((r,i)=>({...r,_id:r.vacant?`v${i}`:r.name}));
  const saved = orderMap && Array.isArray(orderMap[g]) ? orderMap[g] : null;
  if(!saved) return items;
  const idx = r => { const k=saved.indexOf(r._id); return k<0?999:k; };
  return [...items].sort((a,b)=>idx(a)-idx(b));
};
const isActiveMember = m => !m.exclude; // 집계 제외 인원(exclude)
function Bar({ rate, color, height="5px" }) {
  return (<div style={{height,background:"#dfe3ec",borderRadius:"3px",overflow:"hidden",marginTop:"4px"}}><div style={{height:"100%",width:`${Math.min(rate,100)}%`,background:color||rateColor(rate),borderRadius:"3px",transition:"width 0.5s"}} /></div>);
}

// ── 목표 달성률 추이 ────────────────────────────────────────────
const TREND_PALETTE = ["#4f5ba6","#0891b2","#7c3aed","#c0703a","#4a7c59","#b8860b","#be185d","#475569","#0d9488"];
const trendMonthKey = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; };
const trendLabel = k => `${k.slice(2,4)}.${k.slice(5)}`;
function TrendChart({ months, series, height=250 }) {
  const W=640, H=height, L=38, R=18, T=16, B=30;
  const n=months.length;
  const x=i=>n<=1?(L+(W-L-R)/2):L+((W-L-R)*i)/(n-1);
  const y=v=>T+(H-T-B)*(1-Math.max(0,Math.min(100,v))/100);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:"auto",display:"block"}}>
      {[0,25,50,75,100].map(g=>(<g key={g}>
        <line x1={L} x2={W-R} y1={y(g)} y2={y(g)} stroke="#e6e9f1" strokeWidth="1" />
        <text x={L-6} y={y(g)+3} textAnchor="end" fontSize="10" fill="#6b7385">{g}%</text>
      </g>))}
      {months.map((m,i)=>(<text key={m} x={x(i)} y={H-10} textAnchor="middle" fontSize="10" fill="#6b7385">{trendLabel(m)}</text>))}
      {series.map(se=>{
        const pts=months.map((m,i)=>se.values[m]==null?null:[x(i),y(se.values[m]),se.values[m]]).filter(Boolean);
        return (<g key={se.name}>
          {pts.length>1&&<polyline fill="none" stroke={se.color} strokeWidth={se.bold?3:1.8} strokeLinejoin="round" strokeLinecap="round" points={pts.map(q=>q[0]+","+q[1]).join(" ")} />}
          {pts.map((q,k)=>(<g key={k}><circle cx={q[0]} cy={q[1]} r={se.bold?4:3} fill="#fff" stroke={se.color} strokeWidth="2" />
            {se.bold&&<text x={q[0]} y={q[1]-9} textAnchor="middle" fontSize="10" fontWeight="700" fill={se.color}>{q[2]}%</text>}</g>))}
        </g>);
      })}
    </svg>
  );
}
function TrendSpark({ values }) {
  const v=values.filter(x=>x!=null);
  if(v.length<2) return <div style={{fontSize:"9px",color:"#8b93a8",margin:"2px 0 6px"}}>추이: 매월 기록이 쌓이면 표시됩니다 (현재 {v.length}개월)</div>;
  const W=190,H=34,pad=3;
  const pts=v.map((val,i)=>[pad+((W-2*pad)*i)/(v.length-1),H-pad-((H-2*pad)*Math.max(0,Math.min(100,val)))/100]);
  return (<svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:"34px",margin:"2px 0 6px",display:"block"}}>
    <polyline fill="none" stroke="#4f5ba6" strokeWidth="2" strokeLinejoin="round" points={pts.map(q=>q.join(",")).join(" ")} />
    {pts.map((q,i)=>(<circle key={i} cx={q[0]} cy={q[1]} r={i===pts.length-1?3:2} fill={i===pts.length-1?"#4f5ba6":"#fff"} stroke="#4f5ba6" strokeWidth="1.5" />))}
  </svg>);
}
function MemberTrend({ name, current }) {
  const [trend, setTrend] = useState(null);
  useEffect(()=>{ let alive=true; dbGet('settings','trend2027').then(d=>{ if(alive) setTrend(d||{}); }).catch(()=>{ if(alive) setTrend({}); }); return ()=>{ alive=false; }; },[]);
  const mk=trendMonthKey();
  const months=Object.keys(trend||{}).sort();
  const vals=months.map(m=>{ const v=((trend[m]||{}).members||{})[name]; return m===mk&&current!=null?current:v; });
  const pts=months.map((m,i)=>({m,v:vals[i]})).filter(x=>x.v!=null);
  if(!trend) return null;
  if(pts.length<2) return <div style={{fontSize:"9px",color:"#8b93a8",textAlign:"right",maxWidth:"110px",lineHeight:1.4}}>월별 추이<br/>다음 달부터 표시</div>;
  const W=140,H=40,pad=4;
  const xy=pts.map((q,i)=>[pad+((W-2*pad)*i)/(pts.length-1),H-pad-((H-2*pad)*Math.max(0,Math.min(100,q.v)))/100]);
  return (
    <div style={{width:"140px"}}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{width:"140px",height:"40px",display:"block"}}>
        <polyline fill="none" stroke="#4f5ba6" strokeWidth="2" strokeLinejoin="round" points={xy.map(q=>q.join(",")).join(" ")} />
        {xy.map((q,i)=>(<circle key={i} cx={q[0]} cy={q[1]} r={i===xy.length-1?3:2} fill={i===xy.length-1?"#4f5ba6":"#fff"} stroke="#4f5ba6" strokeWidth="1.5" />))}
      </svg>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:"9px",color:"#6b7385"}}><span>{trendLabel(pts[0].m)}</span><span>{trendLabel(pts[pts.length-1].m)}</span></div>
    </div>
  );
}
function TrendModal({ trend, allData, onClose }) {
  const months=Object.keys(trend).sort();
  const partKeys=ORG_GROUP_KEYS;
  const [mode,setMode]=useState("part");
  const [pk,setPk]=useState(partKeys[0]);
  let series=[];
  if(mode==="part"){
    series=[{name:"팀 전체",color:"#1f2540",bold:true,values:Object.fromEntries(months.map(m=>[m,trend[m].team]))},
      ...partKeys.map(k=>({name:k,color:groupColor(k),values:Object.fromEntries(months.map(m=>[m,(trend[m].parts||{})[k]]))}))];
  } else {
    const names=ORG_GROUPS[pk].keys.flatMap(kk=>allData[kk].filter(isActiveMember)).map(m=>m.name);
    series=names.map((nm,i)=>({name:nm,color:TREND_PALETTE[i%TREND_PALETTE.length],values:Object.fromEntries(months.map(m=>[m,(trend[m].members||{})[nm]]))}));
  }
  const tab=(active)=>({padding:"5px 14px",border:"1px solid "+(active?"#4f5ba6":"#dfe3ec"),background:active?"#4f5ba6":"#fff",color:active?"#fff":"#4b5563",borderRadius:"14px",fontSize:"11px",fontWeight:"700",cursor:"pointer"});
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,25,50,0.5)",zIndex:4500,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{background:"#fff",borderRadius:"12px",width:"860px",maxWidth:"96vw",maxHeight:"92vh",overflow:"auto",boxShadow:"0 10px 40px rgba(20,25,50,0.3)"}}>
        <div style={{padding:"14px 20px",borderBottom:"1px solid #e5e7ef",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:"#fff"}}>
          <div><div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px"}}>2027 품질팀</div><div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>📈 목표 달성률 추이</div></div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:"14px 20px"}}>
          <div style={{display:"flex",gap:"6px",alignItems:"center",marginBottom:"10px",flexWrap:"wrap"}}>
            <button onClick={()=>setMode("part")} style={tab(mode==="part")}>팀·파트</button>
            <button onClick={()=>setMode("member")} style={tab(mode==="member")}>팀원별</button>
            {mode==="member"&&<select value={pk} onChange={e=>setPk(e.target.value)} style={{padding:"4px 8px",border:"1px solid #dfe3ec",borderRadius:"8px",fontSize:"11px"}}>{partKeys.map(k=><option key={k} value={k}>{k} 파트</option>)}</select>}
            <span style={{marginLeft:"auto",fontSize:"10px",color:"#6b7385"}}>월별 기록 · 해당 월 마지막으로 저장된 값</span>
          </div>
          {months.length===0?<div style={{padding:"40px 0",textAlign:"center",fontSize:"12px",color:"#8b93a8"}}>아직 기록이 없습니다.</div>:<TrendChart months={months} series={series} />}
          <div style={{display:"flex",flexWrap:"wrap",gap:"12px",margin:"8px 0 12px"}}>
            {series.map(se=>(<span key={se.name} style={{display:"inline-flex",alignItems:"center",gap:"5px",fontSize:"11px",color:"#1f2540",fontWeight:se.bold?"800":"500"}}><i style={{width:"14px",height:"3px",background:se.color,display:"inline-block",borderRadius:"2px"}} />{se.name}</span>))}
          </div>
          {months.length>0&&(<div style={{overflowX:"auto"}}><table style={{borderCollapse:"collapse",width:"100%",fontSize:"11px"}}>
            <thead><tr style={{background:"#f3f4f8"}}><th style={{textAlign:"left",padding:"6px 8px",border:"1px solid #e3e6ee"}}>구분</th>{months.map(m=><th key={m} style={{padding:"6px 8px",border:"1px solid #e3e6ee"}}>{trendLabel(m)}</th>)}</tr></thead>
            <tbody>{series.map(se=>(<tr key={se.name}><td style={{padding:"5px 8px",border:"1px solid #e3e6ee",fontWeight:"700",color:se.color}}>{se.name}</td>{months.map(m=><td key={m} style={{padding:"5px 8px",border:"1px solid #e3e6ee",textAlign:"center"}}>{se.values[m]==null?"-":se.values[m]+"%"}</td>)}</tr>))}</tbody>
          </table></div>)}
        </div>
      </div>
    </div>
  );
}

// ── Dashboard ──────────────────────────────────────────────────
// 대시보드 타일: 팀 목표달성률 · 전략 · 업무 + 빈 칸 2개 (총 5칸, 드래그로 위치 변경, 추후 위젯 자리)
const DASH_DEFAULT_ORDER = ["team","strategy","work","ax","notice"];
const DASH_TILE_H = "250px";
const dashTileBox = {height:DASH_TILE_H,minWidth:0,boxSizing:"border-box",background:"#fff",border:"1px solid #e3e6ee",borderRadius:"8px",padding:"10px 12px",display:"flex",flexDirection:"column",overflow:"hidden"};
// ── 공지 타일: 타일 높이에 맞춰 줄 수를 계산해 항목 요약을 한 줄씩 표시 ──
function NoticeTile({ text, onOpen }) {
  const bodyRef = useRef(null);
  const [avail, setAvail] = useState(100);
  const items = (text||"").split("\n").map(l=>l.replace(/^\s*[-•]\s*/,"").trim()).filter(Boolean);
  useEffect(()=>{
    const el = bodyRef.current;
    if(!el) return;
    const calc = ()=> setAvail(el.clientHeight);
    calc();
    if(typeof ResizeObserver==="undefined") return;
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return ()=> ro.disconnect();
  },[]);
  // 번호 항목(1. 2. …) 앞에는 한 칸 띄움
  const gapOf = (t,i) => (i>0 && /^\d+\./.test(t)) ? 8 : 0;
  const LINE = 19;
  const fitCount = limit => { let used=0, k=0; for(let i=0;i<items.length;i++){ const need=used+gapOf(items[i],i)+LINE; if(need>limit) break; used=need; k++; } return k; };
  const total = fitCount(avail);
  const truncated = total < items.length;
  const shownCount = truncated ? fitCount(avail - LINE) : items.length;
  const shown = items.slice(0, shownCount);
  return (
    <div onClick={onOpen} title="클릭하면 공지사항 전체를 보고 수정할 수 있습니다" style={{...dashTileBox,cursor:"pointer",borderTop:"3px solid #b45309"}}>
      <div style={{fontSize:"9px",fontWeight:"700",color:"#92400e",marginBottom:"6px",display:"flex",alignItems:"center",gap:"5px",flexShrink:0}}>
        📢 공지사항 요약
        <span style={{marginLeft:"auto",fontSize:"9px",color:"#b45309",fontWeight:"700"}}>수정 ›</span>
      </div>
      <div ref={bodyRef} style={{flex:1,minHeight:0,overflow:"hidden"}}>
        {items.length===0 && <span style={{color:"#d3d8e5",fontSize:"11px"}}>등록된 공지사항이 없습니다.</span>}
        {shown.map((t,i)=>(
          <div key={i} style={{fontSize:"12px",color:"#1b1f4b",lineHeight:"19px",height:"19px",marginTop:gapOf(t,i)+"px",paddingLeft:/^\d+\./.test(t)?0:"12px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>· {t}</div>
        ))}
        {truncated && (
          <div style={{fontSize:"11px",color:"#b45309",fontWeight:"700",lineHeight:"19px",height:"19px"}}>… 외 {items.length-shown.length}건 · 클릭하여 전체 보기</div>
        )}
      </div>
    </div>
  );
}

// ── 법인카드 사용내역 (2027, 개인 입력 · 집계) ──
const CARD_COL = 'card2027';
const CARD_ADMIN = '장성수';            // 관리자 (화면 제한용, 보안 아님)
const CARD_CATS = ["복리후생비","업무추진비(일반)","업무추진비(소송)"];
const CARD_BUDGET_DEFAULT = {"복리후생비":2700000,"업무추진비(일반)":1200000,"업무추진비(소송)":735000};
const CARD_APPROVAL_URL = 'https://hdc.dooray.com/task/4254446323673640816/4254454623461412697';   // 업무추진비 사전승인 (Dooray)
const CARD_EXTRA_PEOPLE = [CARD_ADMIN];   // 조직도에 없어도 법인카드 명단에 넣는 인원
const CARD_MONTHS = Array.from({length:12},(_,i)=>String(i+1).padStart(2,"0"));
const cardUid = () => `${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
const cardDefaultDate = () => { const t=axToday(); return t.startsWith("2027") ? t : "2027-01-01"; };
const cardNum = v => Number(String(v ?? "").replace(/,/g,"")) || 0;
const cardFmt = n => Math.round(n||0).toLocaleString("ko-KR");
const cardInp = {width:"100%",padding:"6px 8px",border:"1px solid #cbd5e1",borderRadius:"6px",fontSize:"12px",color:"#1e293b",background:"#fff",boxSizing:"border-box",fontFamily:"inherit",outline:"none"};
const cardBlank = () => ({id:null, date:cardDefaultDate(), cat:"복리후생비", amount:"", people:"1", reason:""});
const cardMonthOf = it => it.date.slice(5,7);
// 해당월: 2027년 중이면 이번 달, 2027 이전이면 1월, 이후면 12월
const cardCurMonth = () => { const t=axToday(); const y=t.slice(0,4), m=t.slice(5,7); return y==="2027" ? m : (y<"2027" ? "01" : "12"); };
const CARD_SHOWN = CARD_MONTHS.slice(0, Number(cardCurMonth()));   // 집계에 표시할 월 (해당월까지)
// 파트별 명단: QC · CS · 소송 · 관리
const cardGroups = () => {
  const g = ORG_GROUP_KEYS.map(k=>({ label:k, names: ORG_GROUPS[k].keys.flatMap(kk=>ORG27[kk].roster.filter(r=>!r.vacant).map(r=>r.name)), vac: ORG_GROUPS[k].keys.flatMap(kk=>ORG27[kk].roster.filter(r=>r.vacant)).length }));
  g.push({ label:"팀장", names: CARD_EXTRA_PEOPLE, vac:0 });
  return g;
};
const CARD_GROUP_COLOR = {"QC":"#4f5ba6","CS":"#0e7490","소송":"#475569","팀장":"#b45309"};
const cardPeopleList = () => cardGroups().flatMap(g=>g.names.map(n=>({name:n, g:g.label})));

const cardBtn = on => ({padding:"4px 8px",borderRadius:"6px",border:on?"1px solid #4f6bd8":"1px solid #cbd5e1",background:on?"#4f6bd8":"#fff",color:on?"#fff":"#475569",fontSize:"11px",fontWeight:"700",cursor:"pointer"});

function CardMonthPicker({ sel, setSel }) {
  const toggle = m => setSel(sel.includes(m) ? sel.filter(x=>x!==m) : [...sel, m].sort());
  return (
    <div style={{display:"flex",gap:"4px",flexWrap:"wrap",alignItems:"center"}}>
      {CARD_MONTHS.map(m=><button key={m} onClick={()=>toggle(m)} style={cardBtn(sel.includes(m))}>{Number(m)}월</button>)}
      <button onClick={()=>setSel([...CARD_MONTHS])} style={{...cardBtn(false),marginLeft:"6px"}}>전체</button>
      <button onClick={()=>setSel([])} style={cardBtn(false)}>해제</button>
    </div>
  );
}

function CardAvatar({ name, onClick }) {
  const photo = PHOTOS[name];
  return (
    <button onClick={onClick} title={`${name} 사용내역 열기`} style={{width:"100%",minWidth:0,padding:"4px",background:"#fff",border:"1px solid #e3e6ee",borderRadius:"8px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:"3px"}}>
      {photo
        ? <img src={photo} alt={name} style={{width:"70px",aspectRatio:"3 / 4",objectFit:"cover",objectPosition:"50% 20%",borderRadius:"5px",display:"block"}} />
        : <div style={{width:"70px",aspectRatio:"3 / 4",borderRadius:"5px",background:"#e2e8f0",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"14px",fontWeight:"800",color:"#475569"}}>{name.slice(-2)}</div>}
      <span style={{fontSize:"14px",fontWeight:"800",color:"#1f2540",lineHeight:"1.3"}}>{name}</span>
    </button>
  );
}

// 사람별 사용내역 창: 월 선택(중복) → 해당 월 내역 확인 · 추가/수정/삭제
function CardPersonDialog({ name, items, onClose, onSaveItem, onDeleteItem }) {
  const [sel, setSel]   = useState(() => [cardCurMonth()]);
  const [form, setForm] = useState(cardBlank);
  const [err, setErr]   = useState("");
  const [busy, setBusy] = useState(false);
  const listed = items.filter(it=>sel.includes(cardMonthOf(it))).sort((a,b)=> a.date<b.date?1:a.date>b.date?-1:0);
  const total  = listed.reduce((a,x)=>a+x.amount,0);
  const perPerson = form.amount ? cardNum(form.amount)/(cardNum(form.people)||1) : 0;
  const cols = "90px 150px 1fr 60px 100px 1fr 110px";

  const validate = f => {
    if(!f.date || !f.date.startsWith("2027")) return "날짜를 2027년으로 입력하세요.";
    if(!(cardNum(f.amount)>0)) return "금액을 입력하세요.";
    if(!(cardNum(f.people)>=1)) return "인원은 1명 이상이어야 합니다.";
    if(!f.reason.trim()) return "사유를 입력하세요.";
    return "";
  };
  const save = async () => {
    const v = validate(form); if(v){ setErr(v); return; }
    const item = {id:form.id||cardUid(), date:form.date, cat:form.cat, amount:cardNum(form.amount), people:cardNum(form.people), reason:form.reason.trim()};
    const m = cardMonthOf(item);
    setBusy(true);
    await onSaveItem(item, form.id);
    setBusy(false); setErr("");
    if(!sel.includes(m)) setSel([...sel, m].sort());          // 입력한 달이 목록에 보이도록
    setForm(f => form.id ? cardBlank() : {...cardBlank(), date:f.date, cat:f.cat});
  };
  const startEdit = it => { setForm({id:it.id, date:it.date, cat:it.cat, amount:String(it.amount), people:String(it.people), reason:it.reason}); setErr(""); };
  const remove = async id => {
    if(!window.confirm("이 사용내역을 삭제할까요?")) return;
    setBusy(true); await onDeleteItem(id); setBusy(false);
    if(form.id===id) setForm(cardBlank());
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,25,50,0.45)",zIndex:4100,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={e=>{ e.stopPropagation(); onClose(); }}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#f8f9fc",borderRadius:"12px",width:"920px",maxWidth:"96vw",height:"760px",maxHeight:"92vh",display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 10px 40px rgba(40,50,100,0.3)"}}>
        <div style={{padding:"14px 20px",background:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid #e2e8f0",flexShrink:0}}>
          <div>
            <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px",marginBottom:"1px"}}>2027 법인카드</div>
            <div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>{name} · 사용내역</div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"14px 20px"}}>
          <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",padding:"10px 12px",marginBottom:"12px"}}>
            <div style={{fontSize:"11px",fontWeight:"800",color:"#3b4468",marginBottom:"8px"}}>확인할 월 선택 (여러 달 선택 가능)</div>
            <CardMonthPicker sel={sel} setSel={setSel} />
            <div style={{fontSize:"11px",color:"#475569",marginTop:"8px"}}>선택한 달 {listed.length}건 · 합계 <b style={{color:"#1f2540"}}>{cardFmt(total)}원</b></div>
          </div>

          <div style={{background:"#fff",border:"1px solid #c7cdf0",borderRadius:"10px",padding:"12px",marginBottom:"12px"}}>
            <div style={{fontSize:"12px",fontWeight:"800",color:"#1f2540",marginBottom:"8px"}}>{form.id?"사용내역 수정":"사용내역 추가"}</div>
            <div style={{display:"grid",gridTemplateColumns:"150px 190px 130px 80px 1fr",gap:"10px",alignItems:"end"}}>
              <label style={{fontSize:"11px",color:"#475569"}}>날짜<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} onClick={e=>{ try { e.currentTarget.showPicker && e.currentTarget.showPicker(); } catch(err) {} }} style={{...cardInp,cursor:"pointer"}} /></label>
              <label style={{fontSize:"11px",color:"#475569"}}>항목<select value={form.cat} onChange={e=>setForm({...form,cat:e.target.value})} style={cardInp}>{CARD_CATS.map(c=><option key={c}>{c}</option>)}</select></label>
              <label style={{fontSize:"11px",color:"#475569"}}>금액(원)<input value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0" style={{...cardInp,textAlign:"right"}} /></label>
              <label style={{fontSize:"11px",color:"#475569"}}>인원<input value={form.people} onChange={e=>setForm({...form,people:e.target.value})} style={{...cardInp,textAlign:"center"}} /></label>
              <label style={{fontSize:"11px",color:"#475569"}}>사유<input value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} placeholder="예: 팀 점심식사" style={cardInp} onKeyDown={e=>{ if(e.key==="Enter" && !busy) save(); }} /></label>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:"10px",marginTop:"10px"}}>
              <span style={{fontSize:"11px",color:"#475569"}}>1인당 <b style={{fontSize:"14px",color:"#1f2540"}}>{cardFmt(perPerson)}원</b></span>
              {err && <span style={{fontSize:"11px",color:"#dc2626",fontWeight:"700"}}>{err}</span>}
              <div style={{marginLeft:"auto",display:"flex",gap:"8px"}}>
                {form.id && <button onClick={()=>{ setForm(cardBlank()); setErr(""); }} style={{padding:"6px 14px",background:"#fff",border:"1px solid #cbd5e1",borderRadius:"8px",fontSize:"12px",cursor:"pointer"}}>수정 취소</button>}
                <button onClick={save} disabled={busy} style={{padding:"6px 18px",background:"#1f2540",border:"none",borderRadius:"8px",color:"#fff",fontSize:"12px",fontWeight:"700",cursor:"pointer"}}>{busy?"저장 중...":form.id?"수정 저장":"추가"}</button>
              </div>
            </div>
          </div>

          <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",overflow:"hidden"}}>
            <div style={{display:"grid",gridTemplateColumns:cols,gap:"8px",padding:"7px 12px",background:"#f3f4f8",fontSize:"11px",fontWeight:"700",color:"#475569"}}>
              <span>날짜</span><span>항목</span><span style={{textAlign:"right"}}>금액</span><span style={{textAlign:"center"}}>인원</span><span style={{textAlign:"right"}}>1인당</span><span>사유</span><span></span>
            </div>
            {listed.length===0 && <div style={{padding:"24px",textAlign:"center",fontSize:"12px",color:"#94a3b8"}}>선택한 달의 사용내역이 없습니다.</div>}
            {listed.map(it=>(
              <div key={it.id} style={{display:"grid",gridTemplateColumns:cols,gap:"8px",padding:"8px 12px",borderTop:"1px solid #f0f2f7",fontSize:"12px",alignItems:"center",color:"#1e293b"}}>
                <span>{it.date.slice(5)}</span>
                <span>{it.cat}</span>
                <span style={{textAlign:"right",fontWeight:"700"}}>{cardFmt(it.amount)}</span>
                <span style={{textAlign:"center"}}>{it.people}</span>
                <span style={{textAlign:"right"}}>{cardFmt(it.amount/(it.people||1))}</span>
                <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.reason}</span>
                <span style={{display:"flex",gap:"4px",justifyContent:"flex-end"}}>
                  <button onClick={()=>startEdit(it)} style={{padding:"3px 8px",background:"#eef0ff",border:"1px solid #c7cdf0",borderRadius:"6px",fontSize:"11px",cursor:"pointer"}}>수정</button>
                  <button onClick={()=>remove(it.id)} disabled={busy} style={{padding:"3px 8px",background:"#fff",border:"1px solid #fecaca",borderRadius:"6px",fontSize:"11px",color:"#dc2626",cursor:"pointer"}}>삭제</button>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CardModal({ onClose }) {
  const people = cardPeopleList();
  const [data, setData]     = useState({});
  const [loaded, setLoaded] = useState(false);
  const [budget, setBudget] = useState(CARD_BUDGET_DEFAULT);
  const [erp, setErp]       = useState({});            // {"01":{cat:금액|null}}
  const [budgetDraft, setBudgetDraft] = useState(null);
  const [tab, setTab]       = useState("사용내역 입력");
  const [openPerson, setOpenPerson]   = useState(null);
  const [pSel, setPSel]     = useState(() => [cardCurMonth()]);   // 월별현황 선택 월 (기본: 해당월)

  const TABS = ["사용내역 입력","월별현황","집계","설정"];

  useEffect(()=>{
    let alive=true;
    Promise.all([...people.map(p=>dbGet(CARD_COL,p.name)), dbGet('settings','cardBudget2027'), dbGet('settings','cardErp2027')]).then(res=>{
      if(!alive) return;
      const next={}; people.forEach((p,i)=>{ next[p.name]=res[i]?.items||[]; });
      setData(next);
      const b=res[people.length], e=res[people.length+1];
      if(b?.monthly) setBudget({...CARD_BUDGET_DEFAULT, ...b.monthly});
      if(e?.monthly) setErp(e.monthly);
      setLoaded(true);
    });
    return ()=>{ alive=false; };
  },[]);



  // 저장 직전에 최신 데이터를 다시 읽어 해당 사람의 내역만 갱신
  const mutatePerson = async (name, fn) => {
    const latest = await dbGet(CARD_COL, name);
    const cur = latest?.items || data[name] || [];
    const next = fn(cur).slice().sort((a,b)=> a.date<b.date?-1:a.date>b.date?1:0);
    setData(prev=>({...prev,[name]:next}));
    await dbSet(CARD_COL, name, {items:next, updatedAt:axToday()});
  };

  const all = people.flatMap(p => (data[p.name]||[]).filter(it=>it.date.startsWith("2027")).map(it=>({...it, who:p.name})));
  const sumOf = (arr, c) => arr.filter(x=>x.cat===c).reduce((a,x)=>a+x.amount,0);
  const budgetTotal = CARD_CATS.reduce((a,c)=>a+(budget[c]||0),0);
  const erpMonthTotal = m => { const r=erp[m]||{}; return CARD_CATS.reduce((a,c)=>a+(r[c]??0),0); };
  const erpEntered = m => { const r=erp[m]||{}; return CARD_CATS.some(c=>r[c]!=null); };

  const budgetFor = (c, n) => (budget[c]||0)*n;
  const pickedAll = all.filter(it=>pSel.includes(cardMonthOf(it)));
  const openItems = openPerson ? (data[openPerson]||[]).filter(it=>it.date.startsWith("2027")) : [];

  const saveBudget = async () => {
    const m={}; CARD_CATS.forEach(c=>{ m[c]=cardNum(budgetDraft[c]); });
    setBudget(m); setBudgetDraft({...m});
    await dbSet('settings','cardBudget2027',{monthly:m});
  };

  const tabBtn = t => ({padding:"7px 16px",borderRadius:"8px 8px 0 0",border:"1px solid #e2e8f0",borderBottom:"none",background:tab===t?"#fff":"#eef0f5",color:tab===t?"#1f2540":"#64748b",fontSize:"12px",fontWeight:"800",cursor:"pointer"});

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(20,25,50,0.5)",zIndex:4000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#f8f9fc",borderRadius:"12px",width:"1040px",maxWidth:"96vw",height:"880px",maxHeight:"92vh",display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 10px 40px rgba(40,50,100,0.3)"}}>
        <div style={{padding:"14px 20px",background:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0,borderBottom:"1px solid #e2e8f0"}}>
          <div>
            <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1px",marginBottom:"1px"}}>2027 품질팀</div>
            <div style={{fontSize:"15px",fontWeight:"700",color:"#1f2540"}}>💳 법인카드 사용내역</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
            <a href={CARD_APPROVAL_URL} target="_blank" rel="noopener noreferrer" style={{padding:"6px 12px",background:"#eef0ff",border:"1px solid #c7cdf0",borderRadius:"8px",fontSize:"12px",fontWeight:"700",color:"#3b4468",textDecoration:"none",whiteSpace:"nowrap"}}>업무추진비 사전승인 ↗</a>
            <button onClick={onClose} style={{background:"none",border:"none",fontSize:"20px",color:"#6b7385",cursor:"pointer"}}>✕</button>
          </div>
        </div>

        <div style={{padding:"10px 20px 0",display:"flex",gap:"6px",background:"#f8f9fc",flexShrink:0,alignItems:"flex-end",borderBottom:"1px solid #e2e8f0"}}>
          {TABS.map(t=><button key={t} onClick={()=>{ setTab(t); if(t==="설정"){ setBudgetDraft({...budget}); } }} style={tabBtn(t)}>{t}</button>)}
        </div>

        <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
          {!loaded && <div style={{textAlign:"center",color:"#94a3b8",fontSize:"12px",padding:"40px 0"}}>불러오는 중...</div>}

          {/* ── 사진 선택 → 사람별 창 ── */}
          {loaded && tab==="사용내역 입력" && (
            <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",padding:"12px 14px"}}>
              {(()=>{
                const gs = cardGroups();
                const panel = (g, cols=2, extra={}) => { const col=CARD_GROUP_COLOR[g.label]||"#64748b"; return (
                  <div key={g.label} style={{background:"#fff",border:"1px solid #e3e6ee",borderTop:`3px solid ${col}`,borderRadius:"10px",overflow:"hidden",...extra}}>
                    <div style={{padding:"8px 10px",background:"#f7f8fb",borderBottom:"1px solid #eef1f6",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{fontSize:"13px",fontWeight:"800",color:col}}>{g.label}</span>
                      <span style={{fontSize:"10px",fontWeight:"700",color:"#64748b"}}>{g.names.length}명{g.vac?` · 공석 ${g.vac}`:""}</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:`repeat(${cols}, minmax(0,1fr))`,gap:"6px",padding:"8px"}}>
                      {g.names.map(n=><CardAvatar key={n} name={n} onClick={()=>setOpenPerson(n)} />)}
                      {Array.from({length:g.vac||0}).map((_,k)=>(
                        <div key={"vac"+k} style={{border:"1px dashed #cbd5e1",borderRadius:"8px",background:"#f8fafc",minHeight:"118px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",fontWeight:"700",color:"#94a3b8"}}>공석</div>
                      ))}
                    </div>
                  </div>
                ); };
                const byLabel = l => gs.find(g=>g.label===l);
                return (
                  <div style={{display:"grid",gridTemplateColumns:"repeat(3, minmax(0,1fr))",gap:"10px",alignItems:"stretch"}}>
                    {panel(byLabel("QC"))}
                    {panel(byLabel("CS"))}
                    <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
                      {panel(byLabel("소송"), 2, {flex:1})}
                      {panel(byLabel("팀장"))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ── 월별현황 (전체 공개) ── */}
          {loaded && tab==="월별현황" && (
            <>
              <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",padding:"12px 14px",marginBottom:"14px",display:"flex",gap:"16px",alignItems:"center"}}>
                <div style={{minWidth:"200px",borderRight:"1px solid #e5e8f0",paddingRight:"16px"}}>
                  {CARD_CATS.map(c=>{ const a=sumOf(pickedAll,c), b=budgetFor(c,pSel.length), pct=b?Math.round(a/b*100):0; const hot=pct>100; return (
                    <div key={c} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:"14px",fontSize:"11px",lineHeight:"1.6",color:"#334155"}}>
                      <span>{c}</span>
                      <b style={{fontSize:"13px",color:hot?"#dc2626":"#4f6bd8"}}>{pct}%</b>
                    </div>
                  ); })}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:"12px",fontWeight:"800",color:"#1f2540",marginBottom:"8px"}}>확인할 월 선택 (여러 달 선택 가능)</div>
                  <CardMonthPicker sel={pSel} setSel={setPSel} />
                </div>
              </div>

              <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",overflow:"hidden"}}>
                <div style={{padding:"10px 14px",fontSize:"12px",fontWeight:"800",color:"#1f2540",background:"#f3f4f8"}}>개인별 사용 현황 (선택한 월)</div>
                <div style={{display:"grid",gridTemplateColumns:"90px 1fr 1fr 1.2fr 1fr 50px",gap:"8px",padding:"7px 14px",fontSize:"11px",fontWeight:"700",color:"#475569",borderBottom:"1px solid #e5e8f0"}}>
                  <span>이름</span><span style={{textAlign:"right"}}>복리후생비</span><span style={{textAlign:"right"}}>업무추진비(일반)</span><span style={{textAlign:"right"}}>업무추진비(소송)</span><span style={{textAlign:"right"}}>합계</span><span style={{textAlign:"right"}}>건수</span>
                </div>
                {people.map(p=>{ const arr=all.filter(x=>x.who===p.name && pSel.includes(cardMonthOf(x))); const t=arr.reduce((a,x)=>a+x.amount,0); return (
                  <div key={p.name} style={{display:"grid",gridTemplateColumns:"90px 1fr 1fr 1.2fr 1fr 50px",gap:"8px",padding:"7px 14px",fontSize:"12px",borderBottom:"1px solid #f0f2f7",color:t?"#1e293b":"#cbd5e1"}}>
                    <span style={{fontWeight:"700"}}>{p.name}</span>
                    <span style={{textAlign:"right"}}>{cardFmt(sumOf(arr,"복리후생비"))}</span>
                    <span style={{textAlign:"right"}}>{cardFmt(sumOf(arr,"업무추진비(일반)"))}</span>
                    <span style={{textAlign:"right"}}>{cardFmt(sumOf(arr,"업무추진비(소송)"))}</span>
                    <span style={{textAlign:"right",fontWeight:"800"}}>{cardFmt(t)}</span>
                    <span style={{textAlign:"right"}}>{arr.length}</span>
                  </div>
                ); })}
              </div>
            </>
          )}

          {/* ── 집계 (전체 공개): ERP 입력 · 예산 대비 증감 ── */}
          {loaded && tab==="집계" && (() => {
            const N = CARD_SHOWN.length;
            const tmplR = `100px repeat(${N}, minmax(0,1fr)) 80px`;
            const groups = [
              ...CARD_CATS.map(c=>({ label:c, budgetVal:budget[c]||0, cat:c })),
              { label:"전체 합계", budgetVal:budgetTotal, cat:null },
            ];
            const teamOf = (m, cat) => all.filter(x=>cardMonthOf(x)===m && (cat==null || x.cat===cat)).reduce((a,x)=>a+x.amount,0);
            const erpOf  = (m, cat) => cat==null ? (erpEntered(m) ? erpMonthTotal(m) : null) : (erp[m]?.[cat] ?? null);
            const red = "#dc2626", blue = "#2563eb";
            return (
              <>
                <div style={{fontSize:"11px",color:"#64748b",marginBottom:"10px"}}>{CARD_SHOWN.length>1 ? `1월~${Number(CARD_SHOWN[CARD_SHOWN.length-1])}월` : "1월"}까지 표시됩니다. 매달 한 칸씩 늘어납니다. 예산 대비 증감은 ERP 입력 − 월 예산이며, + 는 예산 초과입니다.</div>
                <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",overflowX:"auto"}}>
                  <div style={{minWidth:`${340 + CARD_SHOWN.length*72}px`}}>
                    <div style={{display:"flex",background:"#f3f4f8",borderBottom:"1px solid #e5e8f0",fontSize:"11px",fontWeight:"700",color:"#475569"}}>
                      <div style={{width:"150px",padding:"7px 12px",flexShrink:0}}>구분</div>
                      <div style={{flex:1,minWidth:0,display:"grid",gridTemplateColumns:tmplR,gap:"6px",padding:"7px 8px"}}>
                        <span>항목</span>{CARD_SHOWN.map(m=><span key={m} style={{textAlign:"right"}}>{Number(m)}월</span>)}<span style={{textAlign:"right"}}>합계</span>
                      </div>
                    </div>
                    {groups.map(g=>{
                      const fmtD = d => (d>0?"+":"") + cardFmt(d);
                      const rows = [
                        { k:"team", label:"팀원 입력", cell:m=> <span style={{textAlign:"right",color:"#334155"}}>{cardFmt(teamOf(m,g.cat))}</span>,
                          total:()=> <span style={{textAlign:"right",color:"#334155"}}>{cardFmt(CARD_SHOWN.reduce((a,m)=>a+teamOf(m,g.cat),0))}</span> },
                        { k:"erp", label:"ERP 입력", cell:m=> { const v=erpOf(m,g.cat); return v==null ? <span style={{textAlign:"right",color:"#cbd5e1"}}>미입력</span> : <span style={{textAlign:"right",fontWeight:"700"}}>{cardFmt(v)}</span>; },
                          total:()=> { const entered=CARD_SHOWN.filter(m=>erpOf(m,g.cat)!=null); if(!entered.length) return <span style={{textAlign:"right",color:"#cbd5e1"}}>–</span>; const sum=entered.reduce((a,m)=>a+erpOf(m,g.cat),0); return <span style={{textAlign:"right",fontWeight:"800",color:"#1f2540"}}>{cardFmt(sum)}</span>; } },
                        { k:"diff", label:"예산 대비 증감", cell:m=> { const v=erpOf(m,g.cat); if(v==null) return <span style={{textAlign:"right",color:"#cbd5e1"}}>–</span>; const d=v-g.budgetVal; return <span style={{textAlign:"right",fontWeight:"700",color:d>0?red:"#1f2540"}}>{fmtD(d)}</span>; },
                          total:()=> { const entered=CARD_SHOWN.filter(m=>erpOf(m,g.cat)!=null); if(!entered.length) return <span style={{textAlign:"right",color:"#cbd5e1"}}>–</span>; const sum=entered.reduce((a,m)=>a+erpOf(m,g.cat),0); const d=sum-g.budgetVal*entered.length; return <span style={{textAlign:"right",fontWeight:"800",color:d>0?red:"#1f2540"}}>{fmtD(d)}</span>; } },
                      ];
                      return (
                        <div key={g.label} style={{display:"flex",borderBottom:"1px solid #e5e8f0"}}>
                          <div style={{width:"150px",padding:"10px 12px",flexShrink:0,borderRight:"1px solid #f0f2f7",display:"flex",flexDirection:"column",justifyContent:"center"}}>
                            <b style={{fontSize:"12px",color:"#1f2540"}}>{g.label}</b>
                            <span style={{fontSize:"11px",color:"#64748b",marginTop:"3px"}}>월 예산 {cardFmt(g.budgetVal)}원</span>
                          </div>
                          <div style={{flex:1,minWidth:0}}>
                            {rows.map((r,ri)=>(
                              <div key={r.k} style={{display:"grid",gridTemplateColumns:tmplR,gap:"6px",padding:"7px 8px",fontSize:"12px",alignItems:"center",borderBottom:ri<rows.length-1?"1px solid #f5f6fa":"none",background:r.k==="pct"?"#fafbff":"transparent"}}>
                                <span style={{fontSize:"11px",fontWeight:"700",color:r.k==="erp"?"#1f2540":"#475569"}}>{r.label}</span>
                                {CARD_SHOWN.map(m=><div key={m} style={{textAlign:"right"}}>{r.cell(m)}</div>)}
                                <div style={{textAlign:"right"}}>{r.total ? r.total() : null}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            );
          })()}

          {/* ── 설정: 월 기준금액 (복리후생비 · 업무추진비) ── */}
          {loaded && tab==="설정" && budgetDraft && (
            <div style={{background:"#fff",border:"1px solid #e3e6ee",borderRadius:"10px",padding:"16px",maxWidth:"620px"}}>
              <div style={{fontSize:"12px",fontWeight:"800",color:"#1f2540",marginBottom:"4px"}}>월 기준금액 (원)</div>
              <div style={{fontSize:"11px",color:"#64748b",marginBottom:"12px"}}>매월 기준금액입니다. 집계의 예산 대비 계산에 쓰입니다.</div>
              {CARD_CATS.map(c=>(
                <label key={c} style={{display:"grid",gridTemplateColumns:"200px 1fr",gap:"10px",alignItems:"center",marginBottom:"10px",fontSize:"12px",color:"#334155",fontWeight:"700"}}>
                  {c}<input value={cardFmt(cardNum(budgetDraft[c]))} onChange={e=>setBudgetDraft({...budgetDraft,[c]:cardNum(e.target.value)})} style={{...cardInp,textAlign:"right"}} />
                </label>
              ))}
              <div style={{display:"flex",justifyContent:"flex-end",gap:"8px",marginTop:"8px"}}>
                <button onClick={()=>setBudgetDraft({...budget})} style={{padding:"6px 14px",background:"#fff",border:"1px solid #cbd5e1",borderRadius:"8px",fontSize:"12px",cursor:"pointer"}}>되돌리기</button>
                <button onClick={saveBudget} style={{padding:"6px 16px",background:"#1f2540",border:"none",borderRadius:"8px",color:"#fff",fontSize:"12px",fontWeight:"700",cursor:"pointer"}}>기준금액 저장</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {openPerson && loaded && (
        <CardPersonDialog
          name={openPerson}
          items={openItems}
          onClose={()=>setOpenPerson(null)}
          onSaveItem={(item, editId)=>mutatePerson(openPerson, cur => editId ? cur.map(x=>x.id===editId?item:x) : [...cur, item])}
          onDeleteItem={id=>mutatePerson(openPerson, cur=>cur.filter(x=>x.id!==id))}
        />
      )}
    </div>
  );
}

function Dashboard({ allData, allWork, onNavigate, defs=[], onManage, orderMap={}, onOrder, refreshKey=0, onOpenAX, onOpenNotice }) {
  const [dashOrder, setDashOrder] = useState(DASH_DEFAULT_ORDER);
  const [dashDrag, setDashDrag]   = useState(null);
  const [dashOver, setDashOver]   = useState(null);
  const [axAll, setAxAll]         = useState({});
  const [noticeText, setNoticeText] = useState("");
  const axPeople = ORG_GROUP_KEYS.flatMap(g=>ORG_GROUPS[g].keys.flatMap(k=>ORG27[k].roster.filter(r=>!r.vacant).map(r=>({name:r.name, g}))));
  useEffect(()=>{
    let alive=true;
    Promise.all(axPeople.map(p=>dbGet(AX_COL,p.name))).then(res=>{
      if(!alive) return;
      const m={}; axPeople.forEach((p,i)=>{ m[p.name]=res[i]?.items||[]; });
      setAxAll(m);
    });
    return ()=>{ alive=false; };
  },[refreshKey]);
  useEffect(()=>{
    let alive=true;
    dbGet('notice','main').then(d=>{ if(alive) setNoticeText(d?.text||""); });
    return ()=>{ alive=false; };
  },[refreshKey]);
  useEffect(()=>{
    let alive=true;
    dbGet('settings','dashTiles2027').then(d=>{
      if(!alive || !d || !Array.isArray(d.order)) return;
      const ok = d.order.filter(id=>DASH_DEFAULT_ORDER.includes(id));
      const miss = DASH_DEFAULT_ORDER.filter(id=>!ok.includes(id));
      setDashOrder([...ok, ...miss]);
    });
    return ()=>{ alive=false; };
  },[]);
  const moveDashTile = (fromId, toId) => {
    const arr=[...dashOrder];
    const from=arr.indexOf(fromId), to=arr.indexOf(toId);
    if(from<0 || to<0 || from===to) return;
    arr.splice(from,1); arr.splice(to,0,fromId);
    setDashOrder(arr);
    dbSet('settings','dashTiles2027',{order:arr});
  };
  const renderDashTile = (id) => {
    let inner;
    if(id==="team"){
      inner = (
        <div onClick={()=>setTrendOpen(true)} title="클릭하면 달성률 추이를 볼 수 있습니다" style={{...dashTileBox,cursor:"pointer",color:"#1f2540"}}>
          <div style={{fontSize:"10px",color:"#4b5563"}}>팀 목표달성률</div>
          <div style={{fontSize:"34px",fontWeight:"900",lineHeight:1.1,margin:"2px 0"}}>{(()=>{ const act=partKeys.flatMap(k=>allData[k].filter(isActiveMember)); return act.length?Math.round(act.reduce((x,m)=>x+calcRate(m.goals),0)/act.length):0; })()}<span style={{fontSize:"14px"}}>%</span></div>
          <div style={{fontSize:"10px",color:"#4b5563"}}>총 {partKeys.reduce((x,k)=>x+allData[k].filter(isActiveMember).length,0)}명 <span style={{color:"#4f5ba6",fontWeight:"700"}}>· 추이 보기 ›</span></div>
          <TrendSpark values={teamSeries} />
          <div style={{display:"flex",flexDirection:"column",gap:"5px",marginTop:"auto"}}>
            {ORG_GROUP_KEYS.map(k=>{ const pm=ORG_GROUPS[k].keys.flatMap(kk=>allData[kk].filter(isActiveMember)); const av=pm.length?Math.round(pm.reduce((x,m)=>x+calcRate(m.goals),0)/pm.length):0; return (
              <div key={k} style={{display:"flex",alignItems:"center",gap:"6px",fontSize:"10px"}}>
                <span style={{width:"34px",fontWeight:"700",color:"#4b5563"}}>{k}</span>
                <div style={{flex:1,height:"4px",background:"#f3f4f8",borderRadius:"2px",overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(av,100)}%`,background:"#4f5ba6",borderRadius:"2px"}} /></div>
                <span style={{width:"30px",textAlign:"right",fontWeight:"800"}}>{av}%</span>
              </div>); })}
          </div>
        </div>
      );
    } else if(id==="strategy"){
      inner = (
        <div style={{...dashTileBox,borderTop:"3px solid #5b7db5"}}>
          <div style={{fontSize:"9px",fontWeight:"700",color:"#3f5c94",marginBottom:"6px",display:"flex",alignItems:"center",gap:"5px",flexShrink:0}}>
            <span style={{width:"8px",height:"8px",borderRadius:"2px",background:"#5b7db5",display:"inline-block"}} />
            전략 목표 진행현황
            <button onClick={()=>onManage&&onManage("전략")} style={{marginLeft:"auto",padding:"1px 9px",background:"#f1f5fb",border:"1px solid #cbd5ea",borderRadius:"8px",fontSize:"9px",color:"#3f5c94",cursor:"pointer",fontWeight:"700"}}>⚙ 목표 관리</button>
          </div>
          <div style={{flex:1,minHeight:0,overflowY:"auto"}}>
            {STRATEGY_ITEMS.length===0&&emptyGoalBox("전략")}
            {STRATEGY_ITEMS.map((item,i)=><ItemBar key={i} item={item} cat="전략" idx={i} isLast={i===STRATEGY_ITEMS.length-1} />)}
          </div>
        </div>
      );
    } else if(id==="work"){
      inner = (
        <div style={{...dashTileBox,borderTop:"3px solid #5a9a7a"}}>
          <div style={{fontSize:"9px",fontWeight:"700",color:"#2f6b4f",marginBottom:"6px",display:"flex",alignItems:"center",gap:"5px",flexShrink:0}}>
            <span style={{width:"8px",height:"8px",borderRadius:"2px",background:"#5a9a7a",display:"inline-block"}} />
            업무 목표 진행현황
            <button onClick={()=>onManage&&onManage("업무")} style={{marginLeft:"auto",padding:"1px 9px",background:"#f1f7f3",border:"1px solid #c9e0d3",borderRadius:"8px",fontSize:"9px",color:"#2f6b4f",cursor:"pointer",fontWeight:"700"}}>⚙ 목표 관리</button>
          </div>
          <div style={{flex:1,minHeight:0,overflowY:"auto"}}>
            {WORK_ITEMS.length===0&&emptyGoalBox("업무")}
            {WORK_ITEMS.map((item,i)=><ItemBar key={i} item={item} cat="업무" idx={i} isLast={i===WORK_ITEMS.length-1} />)}
          </div>
        </div>
      );
    } else if(id==="ax"){
      const axRate = p => axAvg(axAll[p.name]||[]);
      const axTeam = axPeople.length ? Math.round(axPeople.reduce((a,p)=>a+axRate(p),0)/axPeople.length) : 0;
      const axWritten = axPeople.filter(p=>(axAll[p.name]||[]).length>0).length;
      inner = (
        <div onClick={()=>onOpenAX&&onOpenAX()} title="클릭하면 AX 전환과제를 볼 수 있습니다" style={{...dashTileBox,cursor:"pointer",color:"#1f2540",borderTop:"3px solid #f59e0b"}}>
          <div style={{fontSize:"10px",color:"#4b5563"}}>AX 전환과제 달성률</div>
          <div style={{fontSize:"34px",fontWeight:"900",lineHeight:1.1,margin:"2px 0"}}>{axTeam}<span style={{fontSize:"14px"}}>%</span></div>
          <div style={{fontSize:"10px",color:"#4b5563"}}>총 {axPeople.length}명 · 작성 {axWritten}명 <span style={{color:"#b45309",fontWeight:"700"}}>· 과제 보기 ›</span></div>
          <div style={{display:"flex",flexDirection:"column",gap:"5px",marginTop:"auto"}}>
            {ORG_GROUP_KEYS.map(k=>{ const pm=axPeople.filter(p=>p.g===k); const av=pm.length?Math.round(pm.reduce((x,p)=>x+axRate(p),0)/pm.length):0; return (
              <div key={k} style={{display:"flex",alignItems:"center",gap:"6px",fontSize:"10px"}}>
                <span style={{width:"34px",fontWeight:"700",color:"#4b5563"}}>{k}</span>
                <div style={{flex:1,height:"4px",background:"#f3f4f8",borderRadius:"2px",overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(av,100)}%`,background:"#f59e0b",borderRadius:"2px"}} /></div>
                <span style={{width:"30px",textAlign:"right",fontWeight:"800"}}>{av}%</span>
              </div>); })}
          </div>
        </div>
      );
    } else if(id==="notice"){
      inner = <NoticeTile text={noticeText} onOpen={()=>onOpenNotice&&onOpenNotice()} />;
    } else {
      inner = (
        <div style={{...dashTileBox,border:"1.5px dashed #cbd5e1",background:"#fafbfd",alignItems:"center",justifyContent:"center",color:"#94a3b8",fontSize:"11px"}}>빈 칸 · 추후 위젯 추가</div>
      );
    }
    const isOver = dashOver===id && dashDrag && dashDrag!==id;
    return (
      <div key={id} draggable
        onDragStart={()=>setDashDrag(id)}
        onDragEnd={()=>{ setDashDrag(null); setDashOver(null); }}
        onDragOver={e=>{ e.preventDefault(); if(dashDrag && dashDrag!==id && dashOver!==id) setDashOver(id); }}
        onDragLeave={()=>{ if(dashOver===id) setDashOver(null); }}
        onDrop={e=>{ e.preventDefault(); if(dashDrag) moveDashTile(dashDrag,id); setDashDrag(null); setDashOver(null); }}
        style={{minWidth:0,cursor:"grab",borderRadius:"8px",outline:isOver?"2px dashed #4f5ba6":"none",outlineOffset:"2px",opacity:dashDrag===id?0.4:1,transition:"opacity 0.15s"}}>
        {inner}
      </div>
    );
  };

  const partKeys = Object.keys(MEMBERS);
  const rc = r=>r>=80?"#4a7c59":r>=50?"#b8860b":"#c0703a";
  const leftRef = useRef(null);
  const [qcRowH, setQcRowH] = useState(44);
  const [openItem, setOpenItem] = useState(null);
  // 대시보드 팀원 이름 클릭 팝업: {name, cat, groupLabel, groupMatch}
  const [dashPopup, setDashPopup] = useState(null);

  useEffect(()=>{
    const calc=()=>{ if(!leftRef.current) return; setQcRowH(Math.max(24,Math.floor((leftRef.current.getBoundingClientRect().height-28-24)/allData["QC"].length))); };
    const ro=new ResizeObserver(calc); if(leftRef.current) ro.observe(leftRef.current); setTimeout(calc,0); return ()=>ro.disconnect();
  },[allData]);

  // 팀원 카드 드래그 순서 변경 (같은 파트 내, Firestore에 저장)
  const [dragInfo, setDragInfo] = useState(null);
  const [overId, setOverId] = useState(null);
  const rosterOf = (pk) => groupRosterOrdered(pk, orderMap);
  const dropOn = (pk, targetId) => {
    if(!dragInfo||dragInfo.pk!==pk||dragInfo.id===targetId) return;
    const ids = rosterOf(pk).map(r=>r._id).filter(x=>x!==dragInfo.id);
    const t = ids.indexOf(targetId);
    ids.splice(t<0?ids.length:t,0,dragInfo.id);
    onOrder&&onOrder(pk,ids);
  };
  const dnd = (pk,r) => ({
    draggable:true,
    onDragStart:e=>{ setDragInfo({pk,id:r._id}); try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",r._id); }catch(_){} },
    onDragOver:e=>{ if(dragInfo&&dragInfo.pk===pk){ e.preventDefault(); if(overId!==pk+":"+r._id) setOverId(pk+":"+r._id); } },
    onDrop:e=>{ e.preventDefault(); dropOn(pk,r._id); setOverId(null); setDragInfo(null); },
    onDragEnd:()=>{ setOverId(null); setDragInfo(null); },
  });
  const dOut = (pk,r) => overId===pk+":"+r._id&&dragInfo&&dragInfo.id!==r._id?"2px dashed #4f5ba6":"none";

  // 월별 달성률 기록 (팀·파트·팀원) — 대시보드를 열 때 이번 달 값을 저장
  const [trend, setTrend] = useState({});
  const [trendLoaded, setTrendLoaded] = useState(false);
  const [trendOpen, setTrendOpen] = useState(false);
  useEffect(()=>{ let alive=true; dbGet('settings','trend2027').then(d=>{ if(alive){ setTrend(d||{}); setTrendLoaded(true); } }).catch(()=>{ if(alive) setTrendLoaded(true); }); return ()=>{ alive=false; }; },[]);
  const snapshot = useMemo(()=>{
    const members={}, parts={}; let all=[];
    ORG_GROUP_KEYS.forEach(g=>{ const act=ORG_GROUPS[g].keys.flatMap(kk=>allData[kk].filter(isActiveMember)); act.forEach(m=>{ members[m.name]=calcRate(m.goals); }); parts[g]=act.length?Math.round(act.reduce((x,m)=>x+calcRate(m.goals),0)/act.length):0; all=all.concat(act); });
    return { team: all.length?Math.round(all.reduce((x,m)=>x+calcRate(m.goals),0)/all.length):0, parts, members };
  },[allData]);
  const monthKey = trendMonthKey();
  useEffect(()=>{
    if(!trendLoaded) return;
    const cur=trend[monthKey];
    if(cur && JSON.stringify(cur)===JSON.stringify(snapshot)) return;
    setTrend(prev=>({...prev,[monthKey]:snapshot}));
    dbSet('settings','trend2027',{[monthKey]:snapshot});
  },[trendLoaded,snapshot]);
  const teamSeries = Object.keys(trend).sort().map(m=>trend[m].team);
  const STRATEGY_ITEMS = defsToGroups(defs,"전략");
  const WORK_ITEMS     = defsToGroups(defs,"업무");
  const emptyGoalBox = (cat) => (
    <div style={{textAlign:"center",padding:"18px 8px",fontSize:"11px",color:"#94a3b8"}}>
      등록된 {cat} 목표가 없습니다.
      <div><button onClick={()=>onManage&&onManage(cat)} style={{marginTop:"8px",padding:"5px 16px",background:cat==="전략"?"#5b7db5":"#5a9a7a",border:"none",borderRadius:"8px",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>+ {cat} 목표 등록</button></div>
    </div>
  );

  const getMemberRates = (item, cat) => {
    const result=[];
    partKeys.forEach(pk=>{ allData[pk].forEach(m=>{ const goals=m.goals.filter(g=>g.cat===cat&&item.match(g.과제)); if(!goals.length) return; const ts=goals.reduce((s,g)=>s+g.배점,0); const td=goals.reduce((s,g)=>s+(g.실적||0),0); result.push({name:m.name,part:MEMBERS[pk].label.replace(" 파트",""),partColor:MEMBERS[pk].color,rate:ts>0?Math.round((td/ts)*100):0,totalScore:ts,totalDone:td}); }); });
    return result;
  };

  // 전략: 파란색 계열, 업무: 초록색 계열로 구분
  const ItemBar = ({ item, cat, idx, isLast }) => {
    const key=`${cat}_${idx}`; const isOpen=openItem===key;
    const members=getMemberRates(item,cat);
    const ts=members.reduce((s,m)=>s+m.totalScore,0); const td=members.reduce((s,m)=>s+m.totalDone,0);
    const rate=ts>0?Math.round((td/ts)*100):0;
    const barColor = cat==="전략"?"#5b7db5":"#5a9a7a";
    const textColor = cat==="전략"?"#3f5c94":"#2f6b4f";
    const bgColor   = cat==="전략"?"#f1f5fb":"#f1f7f3";
    const rateC = r=>r>=80?"#4a7c59":r>=50?"#b8860b":"#c0703a";
    const done80 = members.filter(m=>m.rate>=80).length;
    const done50 = members.filter(m=>m.rate>=50&&m.rate<80).length;
    const notYet = members.filter(m=>m.rate<50).length;
    return (
      <div style={{marginBottom:isLast?"0":"10px",paddingBottom:isLast?"0":"10px",borderBottom:isLast?"none":`1px dashed ${barColor}20`}}>
        <div onClick={()=>setOpenItem(isOpen?null:key)} style={{cursor:"pointer"}}>
          {/* 제목 행 */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"5px"}}>
            <div style={{flex:1,minWidth:0}}>
              <div style={{display:"flex",alignItems:"center",gap:"5px",marginBottom:"2px",flexWrap:"wrap"}}>
                <span style={{width:"7px",height:"7px",borderRadius:"50%",background:barColor,flexShrink:0,display:"inline-block"}} />
                <span style={{fontWeight:"700",fontSize:"11px",color:textColor,flexShrink:0}}>{item.label}</span>
                {item.score&&<span style={{fontSize:"9px",color:"#fff",background:barColor,padding:"1px 6px",borderRadius:"4px",fontWeight:"700",flexShrink:0}}>{item.score}점</span>}
                <span style={{fontSize:"8px",color:barColor,background:bgColor,padding:"1px 5px",borderRadius:"6px",border:`1px solid ${barColor}30`,flexShrink:0}}>{members.length}명 {isOpen?"▲":"▼"}</span>
              </div>
              {item.desc&&<div style={{fontSize:"9px",color:"#64748b",paddingLeft:"12px",lineHeight:"1.4"}}>{item.desc}</div>}
            </div>
            <div style={{textAlign:"right",flexShrink:0,marginLeft:"10px"}}>
              <div style={{fontSize:"16px",fontWeight:"900",color:rateC(rate),lineHeight:1}}>{rate}%</div>
              <div style={{fontSize:"8px",color:"#94a3b8",marginTop:"1px"}}>{td}/{ts}점</div>
            </div>
          </div>
          {/* 진행률 바 */}
          <div style={{height:"6px",background:"#e8e8e8",borderRadius:"3px",overflow:"hidden",marginBottom:"5px"}}>
            <div style={{height:"100%",width:`${Math.min(rate,100)}%`,background:barColor,borderRadius:"3px",transition:"width 0.5s"}} />
          </div>
        </div>
        {isOpen&&(
          <div style={{marginTop:"8px",background:bgColor,border:`1px solid ${barColor}30`,borderRadius:"6px",padding:"8px 10px"}}>
            {members.map((m,mi)=>(
              <div key={mi} style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:mi<members.length-1?"6px":"0"}}>
                <span style={{fontSize:"9px",fontWeight:"700",color:m.partColor,background:m.partColor+"18",padding:"1px 5px",borderRadius:"4px",flexShrink:0,minWidth:"22px",textAlign:"center"}}>{m.part}</span>
                <button onClick={e=>{ e.stopPropagation(); setDashPopup({name:m.name,cat,groupLabel:item.label,groupMatch:item.match}); }}
                  style={{fontSize:"11px",fontWeight:"600",color:"#1e293b",minWidth:"36px",flexShrink:0,background:"none",border:"none",cursor:"pointer",padding:"1px 4px",borderRadius:"4px",textDecoration:"underline",textDecorationColor:"#94a3b8"}}>
                  {m.name}
                </button>
                <div style={{flex:1,height:"5px",background:"#e2e8f0",borderRadius:"3px",overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${Math.min(m.rate,100)}%`,background:rateC(m.rate),borderRadius:"3px"}} />
                </div>
                <span style={{fontSize:"11px",fontWeight:"800",color:rateC(m.rate),minWidth:"34px",textAlign:"right"}}>{m.rate}%</span>
                <span style={{fontSize:"9px",color:"#94a3b8",minWidth:"44px",textAlign:"right"}}>{m.totalDone}/{m.totalScore}점</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const MiniBar = ({ rate, color, width=80 }) => (
    <div style={{display:"flex",alignItems:"center",gap:"3px"}}>
      <div style={{width:`${width}px`,height:"5px",background:"#e6e9f1",borderRadius:"2px",overflow:"hidden",flexShrink:0}}><div style={{height:"100%",width:`${Math.min(rate,100)}%`,background:color,borderRadius:"2px"}} /></div>
      <span style={{fontSize:"11px",fontWeight:"700",color,minWidth:"30px"}}>{rate}%</span>
    </div>
  );
  const COLS = "64px 1fr 1fr 1fr 1fr 6px 1fr 1fr 1fr 1fr";

  const PartSection = ({ pk, rowH=30 }) => {
    const pd=MEMBERS[pk]; const pm=allData[pk];
    const avgRate=Math.round(pm.reduce((s,m)=>s+calcRate(m.goals),0)/pm.length);
    const allT=pm.reduce((s,m)=>s+(allWork[m.name]||[]).length,0);
    const allD=pm.reduce((s,m)=>s+(allWork[m.name]||[]).filter(t=>t.상태==="완료").length,0);
    const allU=allT-allD; const allWR=allT>0?Math.round((allD/allT)*100):0;
    return (
      <div style={{background:"#fff",border:"1px solid #dfe3ec",borderRadius:"8px",overflow:"hidden",marginBottom:"6px"}}>
        <div style={{display:"grid",gridTemplateColumns:COLS,height:"28px",alignItems:"center"}}>
          {/* 좌측: 목표 영역 - 파트 색상 */}
          <div style={{gridColumn:"1/6",display:"grid",gridTemplateColumns:"64px 1fr 1fr 1fr 1fr",background:pd.color,height:"100%",alignItems:"center",padding:"0 8px"}}>
            <div style={{fontSize:"11px",color:"#fff",fontWeight:"700"}}>{pd.label}</div>
            {["전략","업무","개인","진행률"].map(l=><div key={l} style={{textAlign:"center",fontSize:"8px",color:"rgba(255,255,255,0.8)"}}>{l}</div>)}
          </div>
          {/* 구분선 */}
          <div style={{background:"#fff",height:"100%",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <div style={{width:"1px",height:"16px",background:"#cbd5e1"}} />
          </div>
          {/* 우측: 업무현황 영역 - 남색 */}
          <div style={{gridColumn:"7/11",display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",background:"linear-gradient(135deg,#5566c9,#7585de)",height:"100%",alignItems:"center",padding:"0 8px"}}>
            {["완료","미완료","완료율","변경일"].map(l=><div key={l} style={{textAlign:"center",fontSize:"8px",color:"rgba(255,255,255,0.85)",fontWeight:"600"}}>{l}</div>)}
          </div>
        </div>
        {pm.map((m,mi)=>{
          const r=calcRate(m.goals); const tasks=allWork[m.name]||[];
          const total=tasks.length; const done=tasks.filter(t=>t.상태==="완료").length;
          const und=total-done; const wr=total>0?Math.round((done/total)*100):0;
          const wc=rc(wr); const undColor=und===0?"#4a7c59":und<=3?"#b8860b":"#c0703a";
          const formatDate = (str) => {
            if(!str) return "-";
            // 2026-03-18 또는 2026-03-18 09:30 형식
            const m = str.match(/(\d{4}[-./])?(\d{1,2})[-./\s](\d{1,2})/);
            if(m) return `${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
            return str.slice(0,5);
          };
          const lastDate=(()=>{
            const allLogs = tasks.flatMap(t=>t.이력||[]);
            if(allLogs.length>0){
              const latest = allLogs.map(l=>l.시각||"").filter(Boolean).sort().reverse()[0];
              return latest ? formatDate(latest) : "-";
            }
            const registered = tasks.filter(x=>x.접수일).sort((a,b)=>b.접수일.localeCompare(a.접수일))[0];
            return registered ? formatDate(registered.접수일) : "-";
          })();
          return (
            <div key={m.name} onClick={()=>onNavigate(pk,mi)} onMouseEnter={e=>e.currentTarget.style.background="#eef0ff"} onMouseLeave={e=>e.currentTarget.style.background=mi%2===0?"#fff":"#f9faff"}
              style={{display:"grid",gridTemplateColumns:COLS,padding:"0 8px",height:`${rowH}px`,borderTop:"1px solid #f0e8e0",background:mi%2===0?"#fff":"#f9faff",alignItems:"center",cursor:"pointer",opacity:m.exclude?0.6:1}}>
              <div style={{fontSize:"11px",fontWeight:"600",color:m.exclude?"#a09890":"#1b1f4b",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{m.name}{m.exclude&&<span style={{marginLeft:"4px",fontSize:"8px",fontWeight:"700",color:"#78716c",background:"#e7e5e4",border:"1px solid #d6d3d1",padding:"0 4px",borderRadius:"6px"}}>제외</span>}</div>
              <div style={{textAlign:"center",fontSize:"11px",color:"#3f5c94",fontWeight:"600"}}>{m.전략}%</div>
              <div style={{textAlign:"center",fontSize:"11px",color:"#2f6b4f",fontWeight:"600"}}>{m.업무}%</div>
              <div style={{textAlign:"center",fontSize:"11px",color:"#6b76b8",fontWeight:"600"}}>{m.개인}%</div>
              <div style={{paddingLeft:"2px"}}><MiniBar rate={r} color={rc(r)} /></div>
              <div style={{borderLeft:"1px solid #e6e9f1",height:"18px"}} />
              <div style={{textAlign:"center",fontSize:"11px",fontWeight:"700",color:"#4f5ba6"}}>{done}</div>
              <div style={{textAlign:"center",fontSize:"11px",fontWeight:"700",color:undColor}}>{und}</div>
              <div style={{paddingLeft:"2px"}}><MiniBar rate={wr} color="#4f5ba6" /></div>
              <div style={{textAlign:"center",fontSize:"11px",color:"#2f3764",fontWeight:"600"}}>{lastDate}</div>
            </div>
          );
        })}
        <div style={{display:"grid",gridTemplateColumns:COLS,padding:"0 8px",height:"24px",background:pd.color+"18",borderTop:`1px solid ${pd.color}40`,alignItems:"center"}}>
          <div style={{fontSize:"11px",fontWeight:"700",color:pd.color}}>평균/합계</div>
          {["-","-","-"].map((v,i)=><div key={i} style={{textAlign:"center",fontSize:"11px",color:"#bbb"}}>{v}</div>)}
          <div style={{paddingLeft:"2px"}}><MiniBar rate={avgRate} color={pd.color} /></div>
          <div style={{borderLeft:"1px solid #e6e9f1",height:"14px"}} />
          <div style={{textAlign:"center",fontSize:"11px",fontWeight:"700",color:"#4f5ba6"}}>{allD}</div>
          <div style={{textAlign:"center",fontSize:"11px",fontWeight:"700",color:allU===0?"#4f5ba6":allU<=5?"#b8860b":"#c0703a"}}>{allU}</div>
          <div style={{paddingLeft:"2px"}}><MiniBar rate={allWR} color="#4f5ba6" /></div>
          <div style={{textAlign:"center",fontSize:"11px",color:"#2f3764"}}>-</div>
        </div>
      </div>
    );
  };

  const totalMembers=partKeys.reduce((s,p)=>s+allData[p].filter(isActiveMember).length,0);
  const totalRate=Math.round(partKeys.reduce((s,p)=>s+allData[p].filter(isActiveMember).reduce((ss,m)=>ss+calcRate(m.goals),0),0)/totalMembers);
  const totAll=partKeys.reduce((s,p)=>s+allData[p].reduce((ss,m)=>ss+(allWork[m.name]||[]).length,0),0);
  const totDone=partKeys.reduce((s,p)=>s+allData[p].reduce((ss,m)=>ss+(allWork[m.name]||[]).filter(t=>t.상태==="완료").length,0),0);
  const totUnd=totAll-totDone; const wRate=totAll>0?Math.round((totDone/totAll)*100):0;

  return (
    <div style={{width:"100%",height:"100%",overflowY:"auto",display:"flex",flexDirection:"column",background:"#f8f9fc",boxSizing:"border-box"}}>

      {/* ── 섹션 1: 목표 타일 5칸 (팀 목표달성률 · 전략 · 업무 · 빈 칸 2개 / 드래그로 위치 변경) ── */}
      <div style={{padding:"8px 16px 4px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
          <div style={{width:"3px",height:"14px",background:"#5b7db5",borderRadius:"2px"}} />
          <span style={{fontSize:"11px",fontWeight:"700",color:"#1e293b",letterSpacing:"0.5px"}}>2027년 목표 진행현황</span>
          <div style={{flex:1,height:"1px",background:"#cbd5ea"}} />
        </div>
        <div style={{overflowX:"auto"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(5, minmax(190px,1fr))",gap:"10px"}}>
            {dashOrder.map(id=>renderDashTile(id))}
          </div>
        </div>
      </div>

      {/* ── 섹션 2: 2027 품질팀 업무맵 (조직도) ── */}
      <div style={{padding:"6px 16px 4px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
          <div style={{width:"3px",height:"14px",background:"#3b4482",borderRadius:"2px"}} />
          <span style={{fontSize:"11px",fontWeight:"700",color:"#1b1f4b",letterSpacing:"0.5px"}}>2027 개인별 목표 및 업무 맵</span>
          <span style={{display:"inline-flex",gap:"5px",alignItems:"center"}}>
            <span style={{fontSize:"10px",fontWeight:"800",color:"#3b4482",background:"#e3e7f5",padding:"1px 9px",borderRadius:"8px"}}>TO {partKeys.reduce((a,k)=>a+ORG27[k].to,0)}</span>
            <span style={{fontSize:"10px",fontWeight:"800",color:"#3b4482",background:"#e3e7f5",padding:"1px 9px",borderRadius:"8px"}}>PO {partKeys.reduce((a,k)=>a+ORG27[k].roster.filter(r=>!r.vacant).length,0)}</span>
            <span style={{fontSize:"10px",fontWeight:"800",color:"#fff",background:"#c0703a",padding:"1px 9px",borderRadius:"8px"}}>공석 {partKeys.reduce((a,k)=>a+ORG27[k].roster.filter(r=>r.vacant).length,0)}</span>
          </span>
          <span style={{fontSize:fs(7,0.47,11),color:"#5b6491"}}>카드를 클릭하면 해당 팀원의 업무로 이동합니다</span>
          <div style={{flex:1,height:"1px",background:"#dfe3ec"}} />
        </div>
      </div>
      <div style={{flexShrink:0,padding:"0 16px 16px",width:"100%",boxSizing:"border-box"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 2fr 1fr",gap:"10px"}}>
          {ORG_GROUP_KEYS.map((pk,ci,arr)=>{
            const pd={color:groupColor(pk)}; const og={desc:ORG_GROUPS[pk].desc,to:groupTo(pk),roster:groupRosterRaw(pk)};
            const po=og.roster.filter(r=>!r.vacant).length;
            return (
              <div key={pk} style={{position:"relative"}}>
                <div style={{background:"#fff",border:`1px solid ${pd.color}80`,borderTop:`4px solid ${pd.color}`,borderRadius:"10px",overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.06)"}}>
                  <div style={{background:pd.color+"18",padding:"8px 12px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${pd.color}40`}}>
                    <div>
                      <div style={{fontSize:fs(11,0.8,18),fontWeight:"800",color:pd.color}}>{pk}</div>
                      <div style={{fontSize:fs(8,0.53,12),color:"#6b4a2e",marginTop:"1px"}}>{og.desc}</div>
                    </div>
                    <div style={{display:"flex",gap:"4px",flexShrink:0}}>
                      <span style={{fontSize:fs(8,0.53,12),fontWeight:"800",color:"#475569",background:"#e2e8f0",padding:"2px 8px",borderRadius:"8px"}}>TO {og.to}</span>
                      <span style={{fontSize:fs(8,0.53,12),fontWeight:"800",color:"#fff",background:po<og.to?"#c0703a":pd.color,padding:"2px 8px",borderRadius:"8px"}}>PO {po}</span>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:pk==="소송"?"1fr":"1fr 1fr",gap:"6px",padding:"8px"}}>
                    {rosterOf(pk).map((r,ri)=>{
                      if(r.vacant) return (
                        <div key={ri} {...dnd(pk,r)} style={{outline:dOut(pk,r),cursor:"grab",display:"flex",alignItems:"center",gap:"9px",padding:"8px",border:"1.5px dashed #cbd5e1",borderRadius:"8px",background:"#fafafa",minHeight:fs(52,3.8,92),boxSizing:"border-box"}}>
                          <div style={{width:fs(30,2.42,58),height:fs(38,3.05,73),background:"#f1f5f9",border:"1px solid #e2e8f0",borderRadius:"4px",flexShrink:0}} />
                          <div style={{fontSize:fs(10,0.7,16),fontWeight:"700",color:"#94a3b8",display:"flex",alignItems:"center",gap:"5px"}}>공석{r.role&&<span style={{fontSize:fs(7,0.47,11),fontWeight:"700",color:"#94a3b8",border:"1px solid #cbd5e1",padding:"0 6px",borderRadius:"8px"}}>{r.role}</span>}</div>
                        </div>
                      );
                      const mi=allData[r._pk].findIndex(m=>m.name===r.name);
                      const m=allData[r._pk][mi];
                      const rate=m?calcRate(m.goals):0;
                      const tasks=allWork[r.name]||[];
                      const axCnt=(axAll[r.name]||[]).length;
                      const openCnt=tasks.filter(t=>t.상태!=="완료").length;
                      const ld=(()=>{
                        const logs=tasks.flatMap(t=>t.이력||[]).map(l=>l.시각||"").filter(Boolean).sort().reverse()[0];
                        const str=logs||(tasks.filter(x=>x.접수일).sort((a,b)=>b.접수일.localeCompare(a.접수일))[0]||{}).접수일;
                        if(!str) return "-";
                        const mm=str.match(/(\d{4}[-./])?(\d{1,2})[-./\s](\d{1,2})/);
                        return mm?`${mm[2].padStart(2,"0")}-${mm[3].padStart(2,"0")}`:str.slice(0,5);
                      })();
                      return (
                        <div key={ri} {...dnd(pk,r)} onClick={()=>onNavigate(r._pk,mi>=0?mi:0)}
                          onMouseEnter={e=>{ e.currentTarget.style.background="#eef0ff"; e.currentTarget.style.borderColor=pd.color; e.currentTarget.style.transform="translateY(-1px)"; }}
                          onMouseLeave={e=>{ e.currentTarget.style.background="#fff"; e.currentTarget.style.borderColor="#e6e9f1"; e.currentTarget.style.transform="none"; }}
                          style={{outline:dOut(pk,r),display:"flex",alignItems:"center",gap:"9px",padding:"8px",border:"1px solid #e6e9f1",borderRadius:"8px",background:"#fff",cursor:"pointer",minHeight:fs(52,3.8,92),boxSizing:"border-box",transition:"all 0.12s"}}>
                          <img src={PHOTOS[r.name]} alt={r.name} style={{width:fs(30,2.42,58),height:fs(38,3.05,73),objectFit:"cover",borderRadius:"4px",border:"1px solid #dfe3ec",flexShrink:0}} />
                          <div style={{minWidth:0,flex:1,display:"flex",alignItems:"center",justifyContent:"space-between",columnGap:fs(8,0.9,16)}}>
                            <div style={{display:"flex",flexDirection:"column",gap:"3px",minWidth:0,flex:1}}>
                              <div style={{display:"flex",alignItems:"center",gap:"5px",flexWrap:"wrap",rowGap:"3px"}}>
                                <span style={{fontSize:fs(12,0.95,21),fontWeight:"800",color:"#1b1f4b"}}>{r.name}</span>
                                {r.role&&<span style={{fontSize:fs(7,0.47,11),fontWeight:"700",color:pd.color,background:pd.color+"18",border:`1px solid ${pd.color}50`,padding:"0 6px",borderRadius:"8px"}}>{r.role}</span>}
                                {r.note&&<span style={{fontSize:fs(7,0.47,11),fontWeight:"700",color:"#78716c",background:"#e7e5e4",padding:"0 6px",borderRadius:"8px"}}>{r.note}</span>}
                                <span style={{display:"inline-flex",alignItems:"baseline",gap:"8px",marginLeft:"auto",whiteSpace:"nowrap"}}>
                                  <span style={{display:"inline-flex",alignItems:"baseline",gap:"3px"}}><span style={{fontSize:fs(8,0.53,12),color:"#4b5580"}}>목표달성</span><b style={{fontSize:fs(12,0.95,21),fontWeight:"800",color:rc(rate),lineHeight:1.1}}>{rate}%</b></span>
                                  <span style={{display:"inline-flex",alignItems:"baseline",gap:"3px"}}><span style={{fontSize:fs(8,0.53,12),color:"#4b5580"}}>AX과제</span><b style={{fontSize:fs(12,0.95,21),fontWeight:"800",color:"#1b1f4b",lineHeight:1.1}}>{axCnt}</b></span>
                                  <span style={{display:"inline-flex",alignItems:"baseline",gap:"3px"}}><span style={{fontSize:fs(8,0.53,12),color:"#4b5580"}}>업무</span><b style={{fontSize:fs(12,0.95,21),fontWeight:"800",color:openCnt>0?"#c0703a":"#2f6b4f",lineHeight:1.1}}>{openCnt}</b></span>
                                </span>
                              </div>
                              <span style={{display:"inline-flex",alignItems:"baseline",gap:"4px",whiteSpace:"nowrap"}}>
                                <span style={{fontSize:fs(8,0.53,12),color:"#4b5580"}}>업데이트</span>
                                <span style={{fontSize:fs(8,0.53,12),color:"#4b5580"}}>{ld.replace("-","/")}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {trendOpen&&<TrendModal trend={trend} allData={allData} onClose={()=>setTrendOpen(false)} />}

      {/* 대시보드 팀원 이름 클릭 팝업 */}
      {dashPopup&&(
        <MemberGoalPopup
          memberName={dashPopup.name}
          cat={dashPopup.cat}
          groupLabel={dashPopup.groupLabel}
          groupMatch={dashPopup.groupMatch}
          allData={allData}
          onClose={e=>{ e&&e.stopPropagation(); setDashPopup(null); }}
        />
      )}
    </div>
  );
}

// ── SummaryModal ──────────────────────────────────────────────
function SummaryModal({ allData, onClose, defs=[] }) {
  const today = new Date().toLocaleDateString("ko-KR",{year:"numeric",month:"long",day:"numeric"});

  const ITEMS = [...defsToGroups(defs,"전략").slice(0,3).map(g=>({...g,cat:"전략"})), ...defsToGroups(defs,"업무").slice(0,3).map(g=>({...g,cat:"업무"}))].map((g,idx)=>({num:idx+1,cat:g.cat,label:g.label,score:g.score,desc:g.desc||g.label,match:g.match}));

  const getRate = (item) => {
    let ts=0,td=0;
    Object.values(allData).flat().filter(isActiveMember).forEach(m=>{
      m.goals.filter(g=>item.match(g.과제)&&g.배점>0).forEach(g=>{ ts+=g.배점; td+=(g.실적||0); });
    });
    return ts>0?Math.round((td/ts)*100):0;
  };

  const getRaw = (item) => {
    const rows=[];
    Object.values(allData).flat().filter(isActiveMember).forEach(m=>{
      m.goals.filter(g=>item.match(g.과제)&&g.배점>0).forEach(g=>{
        const 결과=(g.결과||"").split("||").filter(s=>s.trim());
        const 비고=(g.비고||"").trim();
        if(결과.length||비고) rows.push({name:m.name, pct:g.배점>0?Math.round(((g.실적||0)/g.배점)*100):0, 결과, 비고});
      });
    });
    return rows;
  };

  const [cards, setCards]           = useState({});
  const [loadingMap, setLoadingMap] = useState({});
  const [updatedAt, setUpdatedAt]   = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 팝업 열릴 때 Firebase에서 저장된 요약 불러오기
  useEffect(()=>{
    const loadSaved = async () => {
      const saved = await dbGet("summary","latest");
      if(saved?.data){ setCards(saved.data); setUpdatedAt(saved.updatedAt); }
    };
    loadSaved();
  },[]);

  // SDU 수동 업데이트
  const doSDU = async () => {
    const totalGoals = Object.values(allData).flat().filter(isActiveMember).reduce((s,m)=>s+m.goals.length,0);
    if(totalGoals===0) return;
    setIsRefreshing(true);
    const newCards = {};

    // 배포 환경이 항상 Vercel 서버리스 API를 통하므로 라우트 단일화
    const callAPI = async (prompt) => {
      const res = await fetch("/api/summarize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
      return await res.json();
    };

    for(const item of ITEMS){
      setLoadingMap(p=>({...p,[item.num]:true}));
      const raw = getRaw(item);
      if(!raw.length){
        newCards[item.num]={done:[],pending:[]};
        setCards(p=>({...p,[item.num]:{done:[],pending:[]}}));
        setLoadingMap(p=>({...p,[item.num]:false}));
        continue;
      }
      const dataText = raw.map(r=>`[${r.name} ${r.pct}%]\n결과물: ${r.결과.join(" / ")||"없음"}\n진행현황: ${r.비고.replace(/\n/g," ").slice(0,150)||"없음"}`).join("\n\n");
      const sourceCount = raw.reduce((s,r)=>s + r.결과.length + ((r.비고||"").trim()?1:0), 0);
      const focusLine = item.focus ? `\n\n[우선순위 지침] ${item.focus}\n위 지침에 해당하는 내용이 있으면 done/pending 선별 시 최우선으로 반영할 것.` : "";
      const prompt = `품질팀 "${item.label}" 목표(${item.score}점) 팀원 실적:\n\n${dataText}${focusLine}\n\n두 가지를 각각 추려서 JSON으로 응답. 실적(done)이 핵심이고 미진행(pending)은 보조 정보이니, 분량 비중을 done 위주로 둘 것.\n\n[done] 경영진 보고용 핵심 성과. 이 규칙은 예외를 두지 말고 반드시 지킬 것: 자료(결과물+진행현황)에 서로 다른 내용이 2건 이상 있으면 done은 절대 1개로 응답하면 안 되고 반드시 2개 이상(최대 3개) 반환할 것. "서로 다른 내용"은 꼭 다른 팀원일 필요 없이, 한 사람이 "결과물"을 여러 건 올렸다면 그 여러 건도 서로 다른 성과로 쳐서 각각 별도 done 항목으로 나눠 쓸 것 — 한 문장에 두 가지 성과(예: "A를 완료하여 B를 확립")가 섞여 있다면 이것도 A와 B로 쪼개서 2개로 만들 것. 정말로 자료 전체에 쪼갤 수 있는 내용이 단 1건뿐일 때만 예외적으로 1개 허용. "결과물" 항목은 이미 승인·확정된 산출물이므로 최우선 반영 대상. "결과물"만으로 2~3개를 못 채우면 "진행현황"의 주요 내용을 반드시 끌어와서라도 채울 것(부족하다고 1개로 줄이지 말 것). 각 항목은 단순히 무엇을 했는지 나열하지 말고, 그 결과물이 "${item.label}"이라는 목표 달성에 어떻게 기여했는지 연계해서 서술할 것.\n[pending] 배열 원소는 반드시 0개 또는 정확히 1개여야 함(2개 이상 절대 금지). "현재 실제로 진행 중이면서 막혀있거나 협의·조치가 필요한 사안" 중 가장 시급하거나 대표적인 것 딱 하나만 선정. 자격 조건: 구체적인 원인(데이터 오류, 시스템 결함, 타 부서 협의 필요, 일정 조율 필요 등)이 명시되어 있어야 함. 다음은 반드시 제외: (1) 단순히 "~진행 중"이라고만 쓰인 정상 진행 항목, (2) "계획 대비 실행률/달성률 저조", "연간 점검 횟수 미달" 등 시간이 지나 정기 활동을 계속 수행하면 자연히 채워지는 누적형 수치·비율 지표(실제 장애물이 아니라 단순 시점상의 진행률이므로 이슈가 아님). 이 기준에 맞는 항목이 없으면 빈 배열.\n\n공통 규칙: 중복 제거, 제목 15자 이내. 담당자 이름(사람 이름)은 절대 포함하지 말 것 — 업무 내용만 서술. done의 설명(desc)은 65~75자 분량의 한 문장으로(예시 기준: "Dooray 프로젝트방 운영·품질레터 공유 체계 수립, Snowflake 기반 아이클릭 데이터 연동 및 CS 대시보드 개선 진행 중" 정도의 길이) 작성하되, 이 글자 수는 반드시 "2줄에 꽉 차는 분량"이라는 목표이지 그 이상을 억지로 채우라는 뜻이 아님. 화면에 표시될 폰트/너비 기준으로 정확히 2줄에 들어가는 분량으로 스스로 요약을 조절할 것 — 3줄이 되거나 잘리지 않도록 반드시 2줄 이내로 압축. 60자 미만은 지양. pending의 설명(desc)은 30~45자 분량 한 줄로 짧게, 무엇이 왜 막혀있는지 구체적으로. 모든 설명(desc)은 반드시 명사형으로 종결(예: "~완료", "~구축", "~진행 중", "~협의 필요", "~보류" 등)하고 마침표는 붙이지 않음. "~했습니다", "~합니다", "~했다" 같은 서술형 종결어미는 절대 사용하지 않음. 모든 항목이 동일한 종결 스타일과 분량을 갖도록 통일.\nJSON만 응답: {"done":[{"title":"제목","desc":"설명"}],"pending":[{"title":"제목","desc":"설명"}]}`;
      try {
        const data = await callAPI(prompt);
        const text = (data.content?.[0]?.text||"{}").replace(/```json|```/g,"").trim();
        const parsed = JSON.parse(text);
        let normalized = {done: Array.isArray(parsed.done)?parsed.done:[], pending: (Array.isArray(parsed.pending)?parsed.pending:[]).slice(0,1)};

        // 원본 자료 안의 개별 성과 건수(결과물 항목 수 + 진행현황 존재 여부 합)가 2건 이상인데 done이 1개뿐이면 강하게 한 번 더 요청
        if(normalized.done.length<2 && sourceCount>=2){
          const retryPrompt = `${prompt}\n\n[재요청] 방금 응답이 done 1개였는데, 위 자료에는 쪼갤 수 있는 개별 성과가 최소 ${sourceCount}건 있습니다(같은 사람이 올린 여러 결과물도 포함). 한 문장에 두 가지 성과가 섞여 있다면 나눠서라도 done을 2개 이상으로 다시 응답하세요. 정말 불가능할 때만(내용이 사실상 하나의 사실을 반복 서술한 것뿐일 때만) 1개를 유지하세요.`;
          try {
            const data2 = await callAPI(retryPrompt);
            const text2 = (data2.content?.[0]?.text||"{}").replace(/```json|```/g,"").trim();
            const parsed2 = JSON.parse(text2);
            if(Array.isArray(parsed2.done) && parsed2.done.length>=2){
              normalized = {done: parsed2.done.slice(0,3), pending: (Array.isArray(parsed2.pending)?parsed2.pending:normalized.pending).slice(0,1)};
            }
          } catch(e2){ /* 재요청 실패 시 원래 응답 유지 */ }
        }

        // AI가 그래도 2개를 못 채우면, AI에 더 의존하지 않고 원본 데이터에서 직접 채움 (무조건 2개 보장)
        if(normalized.done.length<2){
          const used = new Set(normalized.done.map(d=>d.desc));
          const extras = [];
          raw.forEach(r=>{
            r.결과.forEach(res=>{ if(res && !used.has(res)) extras.push(res); });
            const note=(r.비고||"").trim();
            if(note && !used.has(note)) extras.push(note);
          });
          if(extras.length>0){
            const extra = extras[0];
            normalized = {...normalized, done:[...normalized.done, {title: extra.length>14?extra.slice(0,14)+"…":extra, desc: extra.length>78?extra.slice(0,78)+"…":extra}]};
          } else if(normalized.done.length===1){
            // 원본 전체가 사실상 한 건뿐일 때: 목표 설명을 근거로 진행 맥락을 담은 두 번째 항목을 보충
            normalized = {...normalized, done:[...normalized.done, {title:`${item.label} 지속 추진`, desc:`${item.desc||item.label} 목표에 따라 관련 실적·진행현황을 지속 관리 중`}]};
          }
        }

        newCards[item.num] = normalized;
        setCards(p=>({...p,[item.num]:normalized}));
      } catch(e){
        const fallback = {done:[{title:"오류",desc:"잠시 후 다시 시도해 주세요."}], pending:[]};
        newCards[item.num] = fallback;
        setCards(p=>({...p,[item.num]:fallback}));
      }
      setLoadingMap(p=>({...p,[item.num]:false}));
    }
    // Firebase에 최종 저장
    const now = new Date().toISOString();
    await dbSet("summary","latest",{data:newCards, updatedAt:now});
    setUpdatedAt(now);
    setIsRefreshing(false);
  };

  const rateColor = r=>r>=80?"#1a5c35":r>=50?"#7c5c0a":"#9b2c2c";
  const rateBg    = r=>r>=80?"#d1fae5":r>=50?"#fef3c7":"#fee2e2";

  // 화면(iframe)과 PDF 출력이 100% 동일하도록, 카드/그리드 HTML을 한 곳에서만 생성
  // 괄호 안 내용은 항상 새 줄로 내려서 표시 (앞 단어가 괄호에 딸려 줄바꿈되는 것 방지)
  const noBreakParens = (text) => (text||"").replace(/\s*(\([^)]*\))/g, m => `<br><span style="white-space:nowrap">${m.trim()}</span>`);

  const buildSummaryHtml = (autoPrint) => {
    const cardData = ITEMS.map(item=>{
      const raw = cards[item.num];
      const done = Array.isArray(raw) ? raw : (raw?.done||[]);
      const pending = Array.isArray(raw) ? [] : (raw?.pending||[]).slice(0,1);
      return { item, rate: getRate(item), done, pending };
    });
    const footerDate = updatedAt
      ? `최종 요약: ${new Date(updatedAt).toLocaleString("ko-KR",{year:"numeric",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"})}`
      : today;
    const totalScoreSum = cardData.reduce((s,cd)=>s+cd.item.score,0);
    const overallRate = totalScoreSum>0 ? Math.round(cardData.reduce((s,cd)=>s+cd.rate*cd.item.score,0)/totalScoreSum) : 0;

    const cardsHTML = cardData.map((cd)=>`
      <div style="background:#faf8f5;border:1px solid #e0d8cc;border-radius:6px;padding:14px 16px;display:flex;flex-direction:column;box-sizing:border-box;height:100%;min-height:0;overflow:hidden;box-shadow:0 1px 2px rgba(45,36,22,0.06);">
        <div style="display:flex;align-items:flex-start;gap:10px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid #e0d8cc;flex-shrink:0;">
          <span style="font-size:28px;font-weight:900;color:#dfe3ec;line-height:1;flex-shrink:0;">${cd.item.num}</span>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:14px;font-weight:800;color:#1b1f4b;">${cd.item.label}</span>
              <span style="font-size:9px;color:#fff;background:${cd.item.cat==="전략"?"#5b7db5":"#5a9a7a"};padding:1px 7px;border-radius:8px;font-weight:700;flex-shrink:0;">${cd.item.cat}목표 · ${cd.item.score}점</span>
            </div>
            ${cd.item.desc?`<div style="font-size:9px;color:#1b1f4b;margin-top:3px;line-height:1.4;min-height:25px;word-break:keep-all;text-wrap:pretty;">${noBreakParens(cd.item.desc)}</div>`:`<div style="min-height:25px;"></div>`}
          </div>
          <span style="font-size:16px;font-weight:900;color:${rateColor(cd.rate)};background:${rateBg(cd.rate)};padding:3px 10px;border-radius:5px;flex-shrink:0;">${cd.rate}%</span>
        </div>
        <div class="bwrap" style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:9px 0;box-sizing:border-box;">
          ${cd.done.length===0
            ? `<div style="font-size:11px;color:#9aa3d0;font-style:italic;">등록된 실적이 없습니다</div>`
            : cd.done.map(b=>`
                <div class="bullet-item" style="display:flex;gap:8px;align-items:flex-start;">
                  <span style="width:6px;height:6px;border-radius:50%;background:#c0703a;flex-shrink:0;margin-top:4px;"></span>
                  <div style="min-width:0;flex:1;">
                    <div style="font-size:11px;font-weight:800;color:#1a1208;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${b.title}</div>
                    <div class="bullet-desc" style="font-size:10px;color:#5a4a38;line-height:1.5;word-break:keep-all;text-wrap:pretty;overflow:hidden;">${noBreakParens(b.desc)}</div>
                  </div>
                </div>`).join("")
          }
        </div>
        <div class="pwrap" style="flex-shrink:0;min-height:58px;margin-top:8px;padding-top:8px;border-top:1px dashed #d8ccb8;">
          <div style="font-size:8px;font-weight:800;color:#b45309;letter-spacing:0.5px;margin-bottom:5px;">⚠ 미진행 · 이슈</div>
          ${cd.pending.length>0?`
            <div style="display:flex;gap:6px;align-items:flex-start;">
              <span style="width:5px;height:5px;border-radius:50%;background:#c0392b;flex-shrink:0;margin-top:4px;"></span>
              <div style="min-width:0;flex:1;">
                <div style="font-size:10px;font-weight:700;color:#8a3a1a;margin-bottom:1px;">${cd.pending[0].title}</div>
                <div style="font-size:9px;color:#7a5a40;line-height:1.4;word-break:keep-all;">${noBreakParens(cd.pending[0].desc)}</div>
              </div>
            </div>` : `<div style="font-size:9px;color:#9aa3d0;font-style:italic;">특이사항 없음</div>`}
        </div>
      </div>
    `).join("");

    return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8">
<title>CSO 품질팀 주요업무 실적 요약</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700;800;900&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;word-break:keep-all;}
  html,body{
    width:297mm;
    height:210mm;
    background:#fff;
    font-family:'Noto Sans KR','Malgun Gothic',sans-serif;
    overflow:hidden;
  }
  body{display:flex;flex-direction:column;}
  .header{padding:16px 28px 12px;border-bottom:2.5px solid #1b1f4b;flex-shrink:0;}
  .kp{font-size:10px;color:#c0703a;letter-spacing:2px;font-weight:700;font-style:italic;margin-bottom:4px;}
  .title{font-size:26px;font-weight:900;color:#1b1f4b;letter-spacing:-0.5px;}
  .title span{color:#c0703a;text-decoration:underline;text-underline-offset:4px;}
  .grid{
    flex:1;
    min-height:0;
    display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    grid-template-rows:repeat(2,minmax(0,1fr));
    gap:16px;
    padding:12px 28px;
  }
  .footer{
    background:#1b1f4b;
    padding:9px 28px;
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-shrink:0;
  }
  .footer span{font-size:10px;color:#c8b89a;letter-spacing:1px;}
  @media print{
    html,body{width:297mm;height:210mm;overflow:hidden;}
    body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  }
  @page{size:A4 landscape;margin:0;}
</style>
</head><body>
<div class="header">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;">
    <div>
      <div class="kp">Key Performance · 2027 주요목표 실적</div>
      <div class="title">CSO 품질팀 <span>주요업무 실적 요약</span></div>
    </div>
    <div style="text-align:right;flex-shrink:0;">
      <div style="font-size:9px;color:#8a7a68;letter-spacing:1px;margin-bottom:2px;">품질팀 전체 진행률</div>
      <div style="font-size:26px;font-weight:900;color:${rateColor(overallRate)};background:${rateBg(overallRate)};padding:4px 14px;border-radius:8px;line-height:1;">${overallRate}%</div>
    </div>
  </div>
</div>
<div class="grid">${cardsHTML}</div>
<div class="footer">
  <span>IPARK현대산업개발 · 품질팀 · 내부 배포용</span>
  <span>${footerDate}</span>
</div>
<script>
// 카드 크기는 고정. AI가 애초에 2줄 분량으로 요약하도록 프롬프트에서 강제하며,
// 여기서는 폰트 크기를 바꾸는 편법 없이 그대로 보여줌. 정말 카드 전체가 넘칠 때만 최후 수단으로 항목을 숨김.
function autoFit(){
  document.querySelectorAll('.bwrap').forEach(function(wrap){
    // 이전 autoFit 결과 초기화 후 다시 측정
    wrap.querySelectorAll('.bullet-item').forEach(function(it){ it.style.display = ''; });
    function overflowing(){ return wrap.scrollHeight > wrap.clientHeight + 1; }
    if(!overflowing()) return;
    // 카드 전체가 넘치면 마지막 항목부터 하나씩 숨김(최소 1개는 유지)
    var items = wrap.querySelectorAll('.bullet-item');
    for(var i=items.length-1;i>=1;i--){
      items[i].style.display = 'none';
      if(!overflowing()) break;
    }
  });
}
function runFitThenPrint(){
  autoFit();
  var again = function(){ autoFit(); ${autoPrint?"setTimeout(function(){window.print();},300);":""} };
  if(document.fonts && document.fonts.ready){ document.fonts.ready.then(again); } else { again(); }
}
window.onload = runFitThenPrint;
</script>
</body></html>`;
  };

  const handlePrint = () => {
    const win = window.open("","_blank","width=1400,height=1000");
    win.document.write(buildSummaryHtml(true));
    win.document.close();
  };

  const A4W = 1122, A4H = 794;
  const [scale, setScale] = useState(1);

  useEffect(()=>{
    const calc = () => {
      const sw = window.innerWidth  * 0.94;
      const sh = (window.innerHeight - 60) * 0.96; // 버튼 영역 60px 제외
      setScale(Math.min(sw/A4W, sh/A4H));
    };
    calc();
    window.addEventListener("resize", calc);
    return ()=>window.removeEventListener("resize", calc);
  },[]);

  // 화면에 보이는 iframe 내용 = PDF로 출력되는 내용과 완전히 동일한 HTML
  const iframeHtml = useMemo(()=>buildSummaryHtml(false), [cards, updatedAt, allData, isRefreshing]);

  return createPortal(
    <>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div id="sum-wrap-outer"
        style={{position:"fixed",top:0,left:0,right:0,bottom:0,width:"100vw",height:"100vh",background:"#161310",zIndex:999999,display:"flex",alignItems:"center",justifyContent:"center"}}
        onClick={onClose}>
        {/* 버튼 - 팝업 바깥 상단 */}
        <div className="no-print" style={{position:"fixed",top:"8px",right:"12px",display:"flex",gap:"6px",alignItems:"center",zIndex:1000000,background:"rgba(0,0,0,0.6)",padding:"5px 10px",borderRadius:"10px"}}>
          {updatedAt&&<span style={{fontSize:"10px",color:"rgba(255,255,255,0.75)"}}>최종: {new Date(updatedAt).toLocaleString("ko-KR",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"})}</span>}
          <button onClick={e=>{e.stopPropagation();doSDU();}} disabled={isRefreshing}
            style={{padding:"5px 10px",background:isRefreshing?"rgba(255,255,255,0.1)":"rgba(255,193,7,0.3)",border:"1px solid rgba(255,193,7,0.6)",borderRadius:"6px",color:"#ffc107",fontSize:"11px",fontWeight:"700",cursor:isRefreshing?"default":"pointer"}}>
            {isRefreshing?"⏳":"UD"}
          </button>
          <button onClick={e=>{e.stopPropagation();handlePrint();}} style={{padding:"5px 10px",background:"#c0703a",border:"none",borderRadius:"6px",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>PDF</button>
          <button onClick={e=>{e.stopPropagation();onClose();}} style={{padding:"5px 10px",background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:"6px",color:"#fff",fontSize:"11px",cursor:"pointer"}}>✕</button>
        </div>

        {/* A4 고정 크기 + JS scale, 내용은 PDF와 동일한 HTML을 iframe으로 렌더 */}
        <div style={{width:A4W*scale, height:A4H*scale, position:"relative", flexShrink:0}}>
          <div id="sum-wrap" onClick={e=>e.stopPropagation()}
            style={{
              position:"absolute", top:0, left:0,
              width:A4W, height:A4H,
              transform:`scale(${scale})`,
              transformOrigin:"top left",
              background:"#fff",
              borderRadius:"4px",
              boxShadow:"0 8px 40px rgba(0,0,0,0.5)",
              overflow:"hidden"
            }}>
            <iframe
              title="summary-preview"
              srcDoc={iframeHtml}
              style={{width:A4W, height:A4H, border:"none", display:"block"}}
            />
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

export default function App() {
  const [activeTab, setActiveTab]   = useState("dashboard");
  const [showNotice, setShowNotice] = useState(false);
  const [showAIWork, setShowAIWork] = useState(false);
  const [showAX, setShowAX] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [dashVer, setDashVer] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [showLabs, setShowLabs] = useState(false);
  const [resultModal, setResultModal] = useState(null);
  const [restoreModal, setRestoreModal] = useState(false);
  const [restoreText, setRestoreText]   = useState("");
  const [orderMap, setOrderMap] = useState({});
  useEffect(()=>{ let alive=true; dbGet('settings','orgOrder2027').then(d=>{ if(alive&&d) setOrderMap(d); }).catch(()=>{}); return ()=>{ alive=false; }; },[]);
  const onOrder = (g, ids) => { setOrderMap(prev=>({...prev,[g]:ids})); dbSet('settings','orgOrder2027',{[g]:ids}); };
  const [sbDrag, setSbDrag] = useState(null);
  const [sbOver, setSbOver] = useState(null);
  const [activePart, setActivePart]     = useState("QC");
  const [activeMember, setActiveMember] = useState(()=>Math.max(0,MEMBERS.QC.members.findIndex(m=>!m.exclude)));
  const firstIdx = pk => Math.max(0,(allData[pk]||[]).findIndex(isActiveMember));
  const [goalDefs, setGoalDefs]     = useState([]);
  const [savedGoals, setSavedGoals] = useState({});
  const allData = useMemo(()=>buildAllData(goalDefs, savedGoals),[goalDefs,savedGoals]);
  const [goalModal, setGoalModal] = useState(null);
  const [goalSlots, setGoalSlots] = useState(0);
  useEffect(()=>{ setGoalSlots(0); },[activePart,activeMember]);
  const saveDefs = async (fn) => {
    const latest = await dbGet(GOALDEFS_PATH[0],GOALDEFS_PATH[1]);
    const next = fn(Array.isArray(latest?.items)?latest.items:goalDefs);
    setGoalDefs(next);
    await dbSet(GOALDEFS_PATH[0],GOALDEFS_PATH[1],{items:next});
  };
  const [allWork, setAllWork] = useState(()=>{ const d={}; Object.keys(WORK_DATA).forEach(n=>{ d[n]=[...(WORK_DATA[n]||[])]; }); return d; });
  const [allReq, setAllReq]   = useState(()=>({...REQUEST_DATA}));
  const [storageLoaded, setStorageLoaded] = useState(false);

  useEffect(()=>{ const h=localStorage.getItem('notice_hide_until'); if(h!==new Date().toISOString().slice(0,10)) setShowNotice(true); },[]);

  useEffect(()=>{
    const load=async()=>{
      try {
        const allNames=Object.values(MEMBERS).flatMap(pd=>pd.members.map(m=>m.name));
        const partKeys=Object.keys(MEMBERS);
        // 목표 실적(goals2027)·업무현황(work)·요청사항·목표 정의를 동시에 병렬 요청
        const goalPromises = allNames.map(async (name)=>[name, await dbGet(GOALS_COL, name)]);
        const workPromises = allNames.map(async (name)=>{
          const saved = await dbGet('work', name);
          return { name, tasks: saved?.tasks || [...(WORK_DATA[name]||[])] };
        });
        const [goalRes, workResults, savedReq, defDoc] = await Promise.all([
          Promise.all(goalPromises),
          Promise.all(workPromises),
          dbGet('req','all'),
          dbGet(GOALDEFS_PATH[0],GOALDEFS_PATH[1]),
        ]);

        const sg={}; goalRes.forEach(([n,v])=>{ if(v) sg[n]=v; });
        setSavedGoals(sg);
        setGoalDefs(Array.isArray(defDoc?.items)?defDoc.items:[]);
        const newWork={};
        workResults.forEach(r=>{ newWork[r.name]=r.tasks; });
        setAllWork(newWork);
        if(savedReq) setAllReq(savedReq);
      } catch(e){ console.error(e); } finally { setStorageLoaded(true); }
    };
    // 익명 인증이 완료된 뒤에만 Firestore 데이터를 불러옴 (보안 규칙: request.auth != null)
    const unsubscribe = onAuthStateChanged(auth, (user)=>{
      if(user){ load(); }
      else { signInAnonymously(auth).catch(e=>{ console.error("익명 로그인 실패:", e); setStorageLoaded(true); }); }
    });
    return () => unsubscribe();
  },[]);

  const part=MEMBERS[activePart]; const members=allData[activePart]; const member=members[activeMember];
  const saveGoalField=(name,gid,obj)=>{
    setSavedGoals(prev=>({...prev,[name]:{...(prev[name]||{}),[gid]:obj}}));
    dbSet(GOALS_COL,name,{[gid]:obj});
  };
  const update=(gi,field,val)=>{
    const m=allData[activePart]?.[activeMember]; const g=m?.goals?.[gi]; if(!g) return;
    let cur={on:true,배점:g.배점,내용:g.내용||'',실적:g.실적||0,비고:g.비고||'',결과:g.결과||''};
    if(field==="배점"){ const b=Math.max(0,Number(val)||0); cur.배점=b; cur.실적=Math.min(cur.실적,b); }
    else if(field==="실적"){ cur.실적=Math.min(Math.max(0,Number(val)||0),g.배점); }
    else { cur[field]=val; }
    saveGoalField(m.name,g.gid,cur);
  };
  const toggleGoal=(defId,on)=>{
    const m=allData[activePart]?.[activeMember]; if(!m) return;
    const prev=savedGoals[m.name]?.[defId]||{};
    if(!on && (prev.실적||prev.내용||prev.비고||prev.결과) && !window.confirm("이 목표를 해제하면 입력한 내용이 화면에서 숨겨집니다. 계속할까요?")) return;
    saveGoalField(m.name,defId,{...prev,on,배점:prev.배점||0});
  };
  const totalRate=calcRate(member.goals); const 배점합=member.goals.reduce((s,g)=>s+g.배점,0); const 실적합=member.goals.reduce((s,g)=>s+(g.실적||0),0);

  if(!storageLoaded) return (
    <div style={{fontFamily:"'Noto Sans KR','Malgun Gothic',sans-serif",background:"#f8f9fc",height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:"12px"}}>
      <div style={{width:"36px",height:"36px",border:"3px solid #e6e9f1",borderTop:"3px solid #4f5ba6",borderRadius:"50%",animation:"spin 0.8s linear infinite"}} />
      <div style={{fontSize:"13px",color:"#5b6491"}}>데이터 불러오는 중...</div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{fontFamily:"'Noto Sans KR','Malgun Gothic',sans-serif",background:"#f8f9fc",color:"#3b2a1a",display:"flex",flexDirection:"column",position:"fixed",top:0,left:0,right:0,bottom:0,overflow:"hidden",boxSizing:"border-box"}}>
      {/* 헤더 */}
      <div style={{background:"linear-gradient(135deg,#161d4a,#243069)",borderBottom:"1px solid #161d4a",padding:"12px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <div style={{width:"4px",height:"28px",background:"linear-gradient(#f97316,#fb923c)",borderRadius:"2px",boxShadow:"0 0 8px #f9731680"}} />
          <div onClick={()=>setActiveTab("dashboard")} style={{cursor:"pointer"}}
            onMouseEnter={e=>{ e.currentTarget.querySelector('.title-text').style.opacity="0.75"; e.currentTarget.querySelector('.title-hint').style.opacity="1"; }}
            onMouseLeave={e=>{ e.currentTarget.querySelector('.title-text').style.opacity="1"; e.currentTarget.querySelector('.title-hint').style.opacity="0"; }}>
            <div style={{fontSize:"10px",letterSpacing:"4px",color:"#c7d2fe",textTransform:"uppercase",fontWeight:"600"}}>2027</div>
            <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
              <div className="title-text" style={{fontSize:"16px",fontWeight:"700",color:"#fff",letterSpacing:"0.3px",transition:"opacity 0.15s"}}>품질팀 업무맵</div>
              <div className="title-hint" style={{fontSize:"10px",color:"rgba(255,255,255,0.7)",opacity:0,transition:"opacity 0.15s",whiteSpace:"nowrap"}}>📊 대시보드로 이동</div>
            </div>
          </div>
        </div>
        <div style={{display:"flex",gap:"6px",alignItems:"center"}}>
          <button onClick={()=>setShowAX(true)} style={{padding:"4px 12px",background:"linear-gradient(135deg,#facc15,#f59e0b)",border:"1px solid #fde68a",borderRadius:"10px",color:"#1f2540",fontSize:"12px",fontWeight:"800",cursor:"pointer",boxShadow:"0 0 0 2px rgba(250,204,21,0.35), 0 2px 8px rgba(245,158,11,0.45)"}}>📑 AX 전환과제</button>
          <div style={{width:"1px",height:"20px",background:"rgba(255,255,255,0.25)"}} />
          {/* 전략: 파란 버튼, 업무: 초록 버튼, 개인: 브라운 버튼 */}
          {[
            {cat:"전략", bg:"rgba(255,255,255,0.16)", border:"rgba(255,255,255,0.35)"},
            {cat:"업무", bg:"rgba(255,255,255,0.16)", border:"rgba(255,255,255,0.35)"},
          ].map(({cat,bg,border})=>{ const cnt=Object.values(allData).flat().reduce((s,m)=>s+m.goals.filter(g=>g.cat===cat&&g.배점>0&&(g.결과||"").trim()).length,0);
            return <button key={cat} onClick={()=>setResultModal({cat,initialGroup:0})}
              style={{display:"flex",alignItems:"center",gap:"5px",padding:"5px 14px",background:bg,border:`1px solid ${border}`,borderRadius:"16px",color:"#fff",fontSize:"11px",fontWeight:"600",cursor:"pointer"}}>
              {cat} 목표{cnt>0&&<span style={{background:"rgba(255,255,255,0.28)",color:"#fff",fontSize:"10px",fontWeight:"800",padding:"1px 6px",borderRadius:"9px"}}>{cnt}</span>}
            </button>; })}
          <a href="https://hdc-quality-app.vercel.app" target="_blank" rel="noopener noreferrer" title="2026년 품질팀 업무맵 열기 (새 탭)"
            style={{display:"flex",alignItems:"center",gap:"5px",padding:"5px 14px",background:"rgba(255,255,255,0.16)",border:"1px solid rgba(255,255,255,0.35)",borderRadius:"16px",color:"#fff",fontSize:"11px",fontWeight:"700",textDecoration:"none",cursor:"pointer"}}>26년 품질팀 업무맵 ↗</a>
          <div style={{width:"1px",height:"20px",background:"rgba(255,255,255,0.25)"}} />
          <button onClick={()=>setShowCard(true)} style={{padding:"4px 10px",background:"rgba(255,255,255,0.12)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:"10px",color:"#fff",fontSize:"12px",fontWeight:"700",cursor:"pointer"}}>💳 법인카드</button>
          <button onClick={()=>setShowAIWork(true)} style={{padding:"4px 10px",background:"rgba(255,255,255,0.12)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:"10px",color:"#fff",fontSize:"12px",fontWeight:"700",cursor:"pointer"}}>🤖 AI업무전환</button>
          <button onClick={()=>setShowNotice(true)} style={{padding:"4px 10px",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.22)",borderRadius:"10px",color:"#fff",fontSize:"12px",cursor:"pointer"}}>📢 공지</button>
          <button onClick={()=>setShowLabs(true)} style={{padding:"4px 12px",background:"rgba(255,255,255,0.12)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:"10px",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>🧪 LABS</button>
          <button onClick={()=>setShowSummary(true)} style={{padding:"4px 12px",background:"rgba(255,255,255,0.12)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:"10px",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer"}}>📋 Summary</button>
          <div style={{width:"1px",height:"20px",background:"rgba(255,255,255,0.25)"}} />
          <button onClick={()=>{ const bk={allData,allWork,allReq,savedAt:new Date().toISOString()}; navigator.clipboard.writeText(JSON.stringify(bk)).then(()=>alert("✅ 백업 완료!")).catch(()=>alert("클립보드 복사 실패")); }} style={{padding:"4px 8px",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.22)",borderRadius:"10px",color:"#fff",fontSize:"13px",cursor:"pointer"}}>BK</button>
          <button onClick={()=>{ setRestoreText(""); setRestoreModal(true); }} style={{padding:"4px 8px",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.22)",borderRadius:"10px",color:"#fff",fontSize:"13px",cursor:"pointer"}}>RS</button>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div style={{flex:1,overflow:"hidden",display:"flex"}}>
        {activeTab==="dashboard"
          ? <div style={{flex:1,overflow:"hidden",display:"flex"}}><Dashboard allData={allData} allWork={allWork} defs={goalDefs} onManage={setGoalModal} orderMap={orderMap} onOrder={onOrder} refreshKey={dashVer} onOpenAX={()=>setShowAX(true)} onOpenNotice={()=>setShowNotice(true)} onNavigate={(p,mi)=>{ setActiveTab("detail"); setActivePart(p); setActiveMember(mi??0); }} /></div>
          : <>
              {/* 팀원 사이드바 */}
              <div style={{width:"160px",minWidth:"160px",background:"#f3f4f8",borderRight:"1px solid #e3e6ee",overflowY:"auto"}}>
                {(()=>{ const g=ORG_GROUP_KEYS.find(k=>ORG_GROUPS[k].keys.includes(activePart))||"QC"; const order=groupRosterOrdered(g,orderMap).map(r=>r._id); const pos=n=>{ const x=order.indexOf(n); return x<0?999:x; }; return ORG_GROUPS[g].keys.flatMap(k=>allData[k].map((m,i)=>({m,i,k,g}))).sort((a,b)=>pos(a.m.name)-pos(b.m.name)); })().map(({m,i,k,g})=>{ const r=calcRate(m.goals); const isA=activePart===k&&activeMember===i;
                  return <button key={k+m.name} draggable={!m.exclude} title="드래그해서 순서를 바꿀 수 있습니다"
                    onDragStart={e=>{ setSbDrag({g,name:m.name}); try{ e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",m.name); }catch(_){} }}
                    onDragOver={e=>{ if(sbDrag&&sbDrag.g===g&&sbDrag.name!==m.name){ e.preventDefault(); if(sbOver!==m.name) setSbOver(m.name); } }}
                    onDrop={e=>{ e.preventDefault(); if(sbDrag&&sbDrag.g===g&&sbDrag.name!==m.name){ const ids=groupRosterOrdered(g,orderMap).map(x=>x._id).filter(x=>x!==sbDrag.name); const t=ids.indexOf(m.name); ids.splice(t<0?ids.length:t,0,sbDrag.name); onOrder(g,ids); } setSbOver(null); setSbDrag(null); }}
                    onDragEnd={()=>{ setSbOver(null); setSbDrag(null); }}
                    onClick={()=>{ setActivePart(k); setActiveMember(i); }} style={{outline:sbOver===m.name?"2px dashed #4f5ba6":"none",outlineOffset:"-2px",display:"block",width:"100%",padding:"12px 14px",textAlign:"left",border:"none",cursor:"pointer",background:isA?"#fff":(m.exclude?"#e7e2dc":"transparent"),opacity:m.exclude?0.75:1,borderLeft:`3px solid ${isA?part.color:"transparent"}`,borderBottom:"1px solid #dfe3ec"}}>
                    <div style={{fontSize:"13px",fontWeight:isA?"700":"400",color:m.exclude?"#8d857c":(isA?"#1b1f4b":"#4b5580")}}>{m.name}{m.exclude&&<span style={{marginLeft:"5px",fontSize:"9px",fontWeight:"700",color:"#78716c",background:"#d6d3d1",padding:"1px 6px",borderRadius:"8px"}}>제외</span>}</div>
                    <div style={{fontSize:"10px",color:rateColor(r),marginTop:"3px"}}>달성 {r}%</div>
                    <Bar rate={r} />
                  </button>; })}
              </div>

              <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
              {member.exclude&&<div style={{flexShrink:0,background:"#78716c",color:"#fff",fontSize:"11px",fontWeight:"700",padding:"6px 16px"}}>🔒 집계 제외 인원 · 조회 전용 (수정 불가) — 팀 총 인원 및 Summary 집계에서 제외됩니다</div>}
              <div
                {...(member.exclude?{
                  onClickCapture:e=>{e.stopPropagation();e.preventDefault();},
                  onMouseDownCapture:e=>{ if(e.target.closest&&e.target.closest("input,textarea,select,button")) e.preventDefault(); },
                  onKeyDownCapture:e=>{ if(e.key!=="Tab"){e.stopPropagation();e.preventDefault();} },
                  onChangeCapture:e=>{e.stopPropagation();},
                  onInputCapture:e=>{e.stopPropagation();},
                  onPasteCapture:e=>{e.stopPropagation();e.preventDefault();},
                  onCutCapture:e=>{e.stopPropagation();e.preventDefault();},
                  onDropCapture:e=>{e.stopPropagation();e.preventDefault();},
                  onDragStartCapture:e=>{e.stopPropagation();e.preventDefault();},
                }:{})}
                style={{flex:1,display:"flex",overflow:"hidden",filter:member.exclude?"grayscale(0.85)":"none"}}>
                {/* 좌측: 목표 관리 (브라운 계열) */}
                <div style={{width:"50%",borderRight:"2px solid #475569",overflowY:"auto",background:"#f8f9fc",display:"flex",flexDirection:"column"}}>
                  <div style={{padding:"12px 20px",borderBottom:"1px solid #e5e7ef",background:"#fff",flexShrink:0}}>
                    <div style={{fontSize:"9px",color:"#6b7385",letterSpacing:"1.5px",textTransform:"uppercase",marginBottom:"2px"}}>2027 팀원 목표</div>
                    <div style={{fontSize:"14px",fontWeight:"700",color:"#1f2540",display:"flex",alignItems:"center",gap:"6px"}}>
                      <span style={{fontSize:"16px"}}>🎯</span> 개인별 목표 관리
                    </div>
                  </div>
                  <div style={{flex:1,overflowY:"auto",padding:"16px 20px"}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"10px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
                        {PHOTOS[member.name]&&<img src={PHOTOS[member.name]} alt={member.name} style={{width:"52px",height:"66px",objectFit:"cover",borderRadius:"6px",border:"1px solid #dfe3ec",flexShrink:0}} />}
                        <span style={{fontSize:"9px",fontWeight:"700",color:part.color,background:part.color+"18",border:`1px solid ${part.color}50`,padding:"2px 8px",borderRadius:"8px"}}>{ORG_GROUP_KEYS.find(g=>ORG_GROUPS[g].keys.includes(activePart))||part.label.replace(" 파트","")}</span>
                        <div style={{fontSize:"20px",fontWeight:"800",color:"#1b1f4b"}}>{member.name}</div>
                        <div style={{fontSize:"10px",color:"#5b6491"}}>전략 {member.전략}점 · 업무 {member.업무}점 · 합계 {member.전략+member.업무}점</div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:"18px"}}>
                        <MemberTrend name={member.name} current={totalRate} />
                        <div style={{textAlign:"right"}}>
                          <div style={{fontSize:"22px",fontWeight:"800",color:rateColor(totalRate)}}>{totalRate}<span style={{fontSize:"11px"}}>%</span></div>
                          <div style={{fontSize:"10px",color:"#5b6491"}}>{실적합}/{배점합}점</div>
                        </div>
                      </div>
                    </div>
                    <div style={{height:"7px",background:"#dfe3ec",borderRadius:"4px",marginBottom:"14px",overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${Math.min(totalRate,100)}%`,background:`linear-gradient(90deg,${part.color},${rateColor(totalRate)})`,borderRadius:"4px",transition:"width 0.5s"}} />
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"12px"}}>
                      <button onClick={()=>setGoalSlots(n=>n+1)} disabled={goalDefs.filter(d=>!savedGoals[member.name]?.[d.id]?.on).length-goalSlots<=0}
                        style={{padding:"6px 16px",background:"#5566c9",border:"none",borderRadius:"8px",color:"#fff",fontSize:"11px",fontWeight:"700",cursor:"pointer",opacity:goalDefs.filter(d=>!savedGoals[member.name]?.[d.id]?.on).length-goalSlots<=0?0.4:1}}>+ 목표 추가</button>
                      <span style={{fontSize:"10px",color:"#5b6491"}}>{goalDefs.length===0?"등록된 팀 목표가 없습니다. 팀장이 목표를 등록하면 선택할 수 있습니다.":"버튼을 누르고 목록에서 내가 맡을 목표를 고르세요."}</span>
                      
                    </div>
                    {member.goals.map((g,gi)=>{
                      const pct=g.배점>0?Math.round(((g.실적||0)/g.배점)*100):0;
                      // 전략: 파란, 업무: 초록, 개인: 브라운
                      const goalBorderColor = g.cat==="전략"?"#5b7db5":g.cat==="업무"?"#5a9a7a":CAT_COLOR[g.cat];
                      const goalBgColor = g.cat==="전략"?"#f1f5fb":g.cat==="업무"?"#f1f7f3":CAT_BG[g.cat];
                      const goalTextColor = g.cat==="전략"?"#3f5c94":g.cat==="업무"?"#2f6b4f":CAT_COLOR[g.cat];
                      return (
                        <div key={gi} style={{background:"#fff",border:"1px solid #e2e8f0",borderLeft:`4px solid ${goalBorderColor}`,borderRadius:"7px",padding:"12px 14px",marginBottom:"10px",boxShadow:"0 1px 3px rgba(0,0,0,0.05)"}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"4px"}}>
                            <div style={{flex:1,marginRight:"8px"}}>
                              <span style={{fontSize:"9px",background:goalBgColor,color:goalTextColor,padding:"1px 7px",borderRadius:"8px",marginRight:"5px",fontWeight:"700",border:`1px solid ${goalBorderColor}40`}}>{g.cat}</span>
                              <span style={{fontSize:"12px",fontWeight:"600",color:"#1e293b"}}>{g.과제}</span>
                            </div>
                            <button onClick={()=>toggleGoal(g.gid,false)} title="이 목표 해제" style={{background:"none",border:"none",color:"#c0703a",cursor:"pointer",fontSize:"10px",fontWeight:"700",padding:"0 4px"}}>✕ 해제</button><span style={{fontSize:"10px",color:"#94a3b8",whiteSpace:"nowrap"}}>{g.배점}점</span>
                          </div>
                          {g.desc&&<div style={{fontSize:"10px",color:"#64748b",lineHeight:"1.5",marginBottom:"6px",whiteSpace:"pre-line"}}>{g.desc}</div>}
                          <div style={{marginBottom:"7px"}}>
                            <div style={{fontSize:"9px",color:"#94a3b8",marginBottom:"2px",fontWeight:"600"}}>나의 목표 (팀원 목표)</div>
                            <textarea value={g.내용||""} onChange={e=>update(gi,"내용",e.target.value)} placeholder="이 목표에서 내가 달성할 구체적인 목표를 입력" rows={2}
                              style={{width:"100%",background:goalBgColor,border:`1px solid ${goalBorderColor}60`,borderRadius:"4px",color:"#1e293b",padding:"4px 6px",fontSize:"11px",lineHeight:"1.5",resize:"vertical",boxSizing:"border-box",fontFamily:"inherit",outline:"none"}} />
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:"6px",marginBottom:"5px"}}>
                            <label style={{fontSize:"10px",color:"#64748b",whiteSpace:"nowrap"}}>배점</label>
                            <input type="number" min="0" value={g.배점||0} onChange={e=>update(gi,"배점",e.target.value)}
                              style={{width:"46px",background:"#fff",border:`1px solid ${goalBorderColor}`,borderRadius:"4px",color:"#1e293b",padding:"3px 6px",fontSize:"12px",fontWeight:"700",textAlign:"center"}} />
                            <span style={{width:"6px"}} />
                            <label style={{fontSize:"10px",color:"#64748b",whiteSpace:"nowrap"}}>실적</label>
                            <input type="number" min="0" max={g.배점} value={g.실적||0} onChange={e=>update(gi,"실적",Math.min(Math.max(0,Number(e.target.value)),g.배점))}
                              style={{width:"50px",background:goalBgColor,border:`1px solid ${(g.실적||0)>=g.배점&&g.배점>0?"#4a7c59":goalBorderColor}`,borderRadius:"4px",color:"#1e293b",padding:"3px 6px",fontSize:"12px",fontWeight:"700",textAlign:"center"}} />
                            <span style={{fontSize:"10px",color:"#94a3b8"}}>/ {g.배점}점</span>
                            <span style={{fontSize:"10px",fontWeight:"800",color:"#fff",background:rateColor(pct),padding:"2px 8px",borderRadius:"10px",minWidth:"34px",textAlign:"center"}}>{pct}%</span>
                          </div>
                          <div style={{height:"5px",background:"#e2e8f0",borderRadius:"3px",overflow:"hidden",marginBottom:"8px"}}>
                            <div style={{height:"100%",width:`${Math.min(pct,100)}%`,background:goalBorderColor,borderRadius:"3px",transition:"width 0.5s"}} />
                          </div>
                          <div style={{marginBottom:"6px"}}>
                            <div style={{fontSize:"9px",color:"#94a3b8",marginBottom:"2px",fontWeight:"600"}}>현재 진행현황</div>
                            <textarea value={g.비고||""} onChange={e=>update(gi,"비고",e.target.value)} placeholder="진행 상황 입력" rows={2}
                              style={{width:"100%",background:"#f8fafc",border:"1px solid #e2e8f0",borderRadius:"4px",color:"#475569",padding:"4px 6px",fontSize:"10px",lineHeight:"1.5",resize:"vertical",boxSizing:"border-box",fontFamily:"inherit",outline:"none"}} />
                          </div>
                          <ResultEditor gi={gi} 결과={g.결과||""} update={update} />
                        </div>
                      );
                    })}
                    {Array.from({length:goalSlots}).map((_,si)=>(
                      <div key={"slot"+si} style={{background:"#fff",border:"1.5px dashed #4f5ba6",borderLeft:"4px solid #4f5ba6",borderRadius:"7px",padding:"12px 14px",marginBottom:"10px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:"8px"}}>
                          <select defaultValue="" onChange={e=>{ if(e.target.value){ toggleGoal(e.target.value,true); setGoalSlots(n=>Math.max(0,n-1)); } }}
                            style={{flex:1,padding:"7px 8px",border:"1px solid #d3d8e5",borderRadius:"6px",fontSize:"12px",fontWeight:"600",color:"#1b1f4b",background:"#fafbff",outline:"none",cursor:"pointer"}}>
                            <option value="">▼ 목표를 선택하세요</option>
                            {["전략","업무"].map(c=>{ const ds=goalDefs.filter(d=>d.cat===c&&!savedGoals[member.name]?.[d.id]?.on); return ds.length?(<optgroup key={c} label={c+" 목표"}>{ds.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</optgroup>):null; })}
                          </select>
                          <button onClick={()=>setGoalSlots(n=>Math.max(0,n-1))} style={{padding:"6px 12px",background:"#e6e9f1",border:"none",borderRadius:"6px",fontSize:"11px",color:"#3b4482",cursor:"pointer",fontWeight:"700"}}>취소</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 우측: 업무 현황 (다크 슬레이트 계열 - 목표와 명확히 구분) */}
                <WorkPanel name={member.name} partColor={part.color} workData={allWork} setWorkData={setAllWork} reqData={allReq} setReqData={setAllReq} />
              </div>
              </div>
            </>
        }
      </div>

      {/* 복원 모달 */}
      {restoreModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(59,26,10,0.5)",zIndex:3000,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setRestoreModal(false)}>
          <div style={{background:"#f8f9fc",borderRadius:"10px",width:"520px",maxWidth:"94vw",boxShadow:"0 8px 32px rgba(91,51,23,0.3)"}} onClick={e=>e.stopPropagation()}>
            <div style={{padding:"14px 20px",background:"#fff",borderRadius:"10px 10px 0 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:"14px",fontWeight:"700",color:"#1f2540"}}>📂 데이터 복원</div>
              <button onClick={()=>setRestoreModal(false)} style={{background:"none",border:"none",fontSize:"18px",color:"#6b7385",cursor:"pointer"}}>✕</button>
            </div>
            <div style={{padding:"16px 20px"}}>
              <div style={{fontSize:"11px",color:"#5b6491",marginBottom:"8px"}}>백업 텍스트를 아래에 붙여넣기 하세요 (Ctrl+V)</div>
              <textarea value={restoreText} onChange={e=>setRestoreText(e.target.value)} placeholder="백업 텍스트를 여기에 붙여넣기 하세요..." rows={6}
                style={{width:"100%",padding:"8px 10px",border:"1px solid #d3d8e5",borderRadius:"5px",fontSize:"11px",color:"#1b1f4b",background:"#fff",resize:"none",boxSizing:"border-box",fontFamily:"inherit",outline:"none"}} />
              <div style={{display:"flex",justifyContent:"flex-end",gap:"8px",marginTop:"10px"}}>
                <button onClick={()=>setRestoreModal(false)} style={{padding:"6px 16px",background:"#e6e9f1",border:"none",borderRadius:"8px",fontSize:"11px",color:"#3b4482",cursor:"pointer",fontWeight:"600"}}>취소</button>
                <button onClick={async()=>{
                  try {
                    const data=JSON.parse(restoreText);
                    if(data.allData){ const sg={}; Object.values(data.allData).flat().forEach(m=>{ const gd={}; (m.goals||[]).forEach(g=>{ if(g.gid) gd[g.gid]={on:true,배점:g.배점||0,내용:g.내용||'',실적:g.실적||0,비고:g.비고||'',결과:g.결과||''}; }); sg[m.name]=gd; }); setSavedGoals(prev=>({...prev,...sg})); } if(data.allWork) setAllWork(data.allWork); if(data.allReq) setAllReq(data.allReq);
                    try {
                      for(const pk of Object.keys(data.allData||{})){ for(const m of (data.allData[pk]||[])){ const gd={}; (m.goals||[]).forEach(g=>{ if(g.gid) gd[g.gid]={on:true,배점:g.배점||0,내용:g.내용||'',실적:g.실적||0,비고:g.비고||'',결과:g.결과||''}; }); if(Object.keys(gd).length) await dbSet(GOALS_COL,m.name,gd); } }
                      for(const [name,tasks] of Object.entries(data.allWork||{})){ await dbSet('work',name,{tasks:Array.isArray(tasks)?tasks:[]}); }
                      if(data.allReq) await dbSet('req','all',data.allReq);
                    } catch(e){ console.error(e); }
                    setRestoreModal(false); setRestoreText(""); alert(`✅ 복원 완료!\n저장일시: ${data.savedAt?new Date(data.savedAt).toLocaleString("ko-KR"):"알 수 없음"}`);
                  } catch(err){ alert("❌ 형식이 올바르지 않습니다."); }
                }} style={{padding:"6px 18px",background:"#5566c9",border:"none",borderRadius:"8px",fontSize:"11px",color:"#fff",cursor:"pointer",fontWeight:"700"}}>복원 실행</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showNotice&&<NoticeModal onClose={()=>{ setShowNotice(false); setDashVer(v=>v+1); }} />}
      {showAIWork&&<AIWorkModal onClose={()=>setShowAIWork(false)} />}
      {showCard&&<CardModal onClose={()=>setShowCard(false)} />}
      {showAX&&<AXModal onClose={()=>{ setShowAX(false); setDashVer(v=>v+1); }} orderMap={orderMap} onOrder={onOrder} />}
      {showLabs&&<LabsModal onClose={()=>setShowLabs(false)} />}
      {showSummary&&<SummaryModal allData={allData} defs={goalDefs} onClose={()=>setShowSummary(false)} />}
      {resultModal&&<ResultModal cat={resultModal.cat} initialGroup={resultModal.initialGroup} groups={defsToGroups(goalDefs,resultModal.cat)} onManage={()=>setGoalModal(resultModal.cat)} allData={allData} onClose={()=>setResultModal(null)} />}
      {goalModal&&<GoalDefModal initialCat={goalModal} defs={goalDefs} saveDefs={saveDefs} allData={allData} onClose={()=>setGoalModal(null)} />}
    </div>
  );
}
