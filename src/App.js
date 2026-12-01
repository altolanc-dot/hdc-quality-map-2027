// 품질팀 업무맵 - 미업데이트 팀원 알림 메일 (Google Apps Script)
// 사용법: script.google.com 새 프로젝트에 붙여넣기 → 함수 "알림실행" 선택 후 ▶ 실행(최초 1회 권한 허용) → 트리거 설정

const PROJECT_ID = "hdc-quality-team";
const API_KEY    = "AIzaSyB8CS6XJKBAqlSTaOZY1g1Dt3zCVjqMvBE";
const APP_URL    = "https://hdc-quality-map-2027.vercel.app";
const START_DATE = "2026-12-02";   // 이 날짜부터 메일 발송 (그 전에는 발송하지 않음)
const SENDER_NAME = "품질팀 업무맵";
const STALE_DAYS  = 7;   // 이 일수 이상 업데이트가 없으면 알림
const REPEAT_DAYS = 3;   // 같은 사람에게 재알림 최소 간격

// 알림 대상 (공석·휴직(정경주)·팀장·출납업무 제외)
const RECIPIENTS = {
  "김성진":"6623@hdc-dvp.com", "김효진":"gimyojin@hdc-dvp.com", "류지수":"ryujisoo@hdc-dvp.com",
  "박성준":"psjzzang@hdc-dvp.com", "박정호":"6704@hdc-dvp.com", "박찬우":"pcw8635@hdc-dvp.com",
  "박형건":"hrypark@hdc-dvp.com", "배춘호":"hohada@hdc-dvp.com", "이정호":"6698@hdc-dvp.com",
  "이희윤":"4928@hdc-dvp.com", "임병근":"frankeng@hdc-dvp.com", "장효린":"chr4504@hdc-dvp.com",
  "조성우":"swcho@hdc-dvp.com", "한진헌":"6238@hdc-dvp.com",
};

function fromVal_(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromVal_);
  if ("mapValue" in v) { const o = {}; const f = v.mapValue.fields || {}; Object.keys(f).forEach(k => o[k] = fromVal_(f[k])); return o; }
  return null;
}
function fromDoc_(d) { const o = {}; const f = d.fields || {}; Object.keys(f).forEach(k => o[k] = fromVal_(f[k])); return o; }
function pickDate_(s) { const m = String(s || "").match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/); return m ? m[1] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[3]).slice(-2) : null; }
function dayDiff_(a, b) { return Math.round((new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 86400000); }
function lastUpdate_(tasks) {
  const logs = [];
  tasks.forEach(t => (t.이력 || []).forEach(l => { const d = pickDate_(l.시각); if (d) logs.push(d); }));
  if (logs.length) return logs.sort().pop();
  const reg = tasks.map(t => pickDate_(t.접수일)).filter(Boolean).sort();
  return reg.length ? reg.pop() : null;
}

// 공휴일 판단: ① 구글 캘린더 "대한민국 공휴일"(대체공휴일 자동 반영) ② 직접 입력 목록(예비)
const HOLIDAYS_FALLBACK = [
  "2026-12-25",
  "2027-01-01", "2027-02-05", "2027-02-06", "2027-02-07", "2027-02-08", "2027-03-01", "2027-05-05", "2027-05-13",
  "2027-06-06", "2027-08-15", "2027-08-16", "2027-09-14", "2027-09-15", "2027-09-16", "2027-10-03", "2027-10-04",
  "2027-10-09", "2027-10-11", "2027-12-25", "2027-12-27",
];
function isHoliday_(ymd) {
  if (HOLIDAYS_FALLBACK.indexOf(ymd) >= 0) return true;
  try {
    const cal = CalendarApp.getCalendarById("ko.south_korea#holiday@group.v.calendar.google.com");
    if (cal) {
      const d = new Date(ymd + "T00:00:00+09:00");
      return cal.getEventsForDay(d).length > 0;
    }
  } catch (e) { Logger.log("공휴일 캘린더 조회 실패(예비 목록만 사용): " + e); }
  return false;
}

function 대상확인() { 알림실행(true); }   // 메일 없이 대상만 로그로 확인

function 알림실행(dry) {
  const today = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd");
  // 평일(월~금)·공휴일 아님일 때만 발송. 대상확인(dry)은 항상 동작
  if (dry !== true) {
    if (today < START_DATE) { Logger.log("발송 시작일(" + START_DATE + ") 전이라 발송하지 않음"); return; }
    if (Number(Utilities.formatDate(new Date(), "Asia/Seoul", "u")) >= 6) { Logger.log("주말이라 발송하지 않음"); return; }
    if (isHoliday_(today)) { Logger.log("공휴일이라 발송하지 않음: " + today); return; }
  }
  const auth = JSON.parse(UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY,
    { method: "post", contentType: "application/json", payload: JSON.stringify({ returnSecureToken: true }) }).getContentText());
  const H = { Authorization: "Bearer " + auth.idToken };
  const base = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents";
  const get = path => { const r = UrlFetchApp.fetch(base + path, { headers: H, muteHttpExceptions: true }); return r.getResponseCode() === 200 ? fromDoc_(JSON.parse(r.getContentText())) : null; };

  const sentLog = (get("/settings/notifyLog") || {}).sent || {};
  const targets = [];
  Object.keys(RECIPIENTS).forEach(name => {
    const tasks = (get("/work/" + encodeURIComponent(name)) || {}).tasks || [];
    const last = lastUpdate_(tasks);
    const days = last ? dayDiff_(today, last) : null;
    const stale = days === null || days >= STALE_DAYS;
    const recently = sentLog[name] && dayDiff_(today, sentLog[name]) < REPEAT_DAYS;
    if (stale && !recently) targets.push({ name: name, email: RECIPIENTS[name], last: last, days: days });
  });

  if (dry === true) { Logger.log("오늘 " + today + " / 알림 대상 " + targets.length + "명\n" + targets.map(t => t.name + " (" + (t.last || "기록 없음") + ")").join("\n")); return; }

  targets.forEach(t => {
    const since = t.last ? t.last + " (" + t.days + "일 전)" : "기록 없음";
    MailApp.sendEmail({
      to: t.email, name: SENDER_NAME,
      subject: "[품질팀 업무맵] " + t.name + "님, 업무 업데이트를 부탁드립니다",
      body: t.name + "님 안녕하세요.\n\n마지막 업무 업데이트: " + since + "\n" + STALE_DAYS + "일 이상 업데이트가 없어 알려드립니다.\n아래 링크에서 진행 중인 업무의 진행 상황을 업데이트해 주세요.\n\n" + APP_URL + "\n\n※ 이 메일은 발신 전용으로 자동 발송되었습니다. 회신하지 마세요.",
    });
    sentLog[t.name] = today;
  });

  if (targets.length) {
    const fields = {}; Object.keys(sentLog).forEach(k => fields[k] = { stringValue: sentLog[k] });
    UrlFetchApp.fetch(base + "/settings/notifyLog?updateMask.fieldPaths=sent", { method: "patch", contentType: "application/json",
      headers: H, payload: JSON.stringify({ fields: { sent: { mapValue: { fields: fields } } } }) });
  }
  Logger.log("발송 완료: " + targets.map(t => t.name).join(", "));
}
