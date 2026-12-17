/* 멍냥칼로리 · 사료량 + 위험 음식 위험도 계산기 */
(function () {
  "use strict";

  var state = { pet: "dog", act: "normal", neut: "yes" };

  // 체중 1kg당 최소 독성 기준(g). dogRatio / catRatio 중 해당 동물 값을 쓴다.
  var FOODS = {
    milk_choco: { name: "밀크 초콜릿", dog: 10, cat: 10, sign: "구토·흥분·심장 박동 증가", note: "테오브로민 함량이 낮아 다크보다는 덜 위험하지만, 양이 많으면 같은 증상이 나타납니다." },
    dark_choco: { name: "다크 초콜릿", dog: 3.6, cat: 3.6, sign: "구토·근육 경련·부정맥", note: "카카오 함량이 높을수록 위험합니다. 70% 이상 다크 초콜릿은 기준량이 절반 이하로 낮아집니다." },
    cocoa: { name: "코코아 파우더", dog: 0.77, cat: 0.77, sign: "심한 구토·경련·호흡 곤란", note: "초콜릿 원료라 소량으로도 위험합니다. 베이킹 코코아는 특히 주의하세요." },
    grape: { name: "포도", dog: 0.7, cat: 0.7, sign: "구토·급성 신부전", note: "포도 알맹이 1개가 약 5g입니다. 신장 손상은 48~72시간 뒤에 나타날 수 있습니다." },
    raisin: { name: "건포도", dog: 0.7, cat: 0.7, sign: "구토·급성 신부전", note: "말린 포도는 수분이 빠져 같은 무게에 독성 성분이 더 농축돼 있습니다." },
    onion: { name: "양파", dog: 15, cat: 5, sign: "용혈성 빈혈·혈뇨", note: "익혀도 독성은 사라지지 않습니다. 양파가 든 국물·분말도 위험합니다." },
    garlic: { name: "마늘", dog: 5, cat: 1, sign: "빈혈·위장 장애", note: "고양이는 마늘에 특히 민감합니다. 소량의 마늘가루도 누적되면 문제가 됩니다." },
    xylitol: { name: "자일리톨", dog: 0.1, cat: 0.1, sign: "저혈당·간 손상", note: "무설탕 껌·사탕·치약에 들어 있습니다. 섭취 후 30분 안에 저혈당이 올 수 있어 즉시 병원으로 가야 합니다." }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function nf(n, d) { return Number(n).toFixed(d === undefined ? 0 : d); }
  function todayLabel() {
    var d = new Date();
    return d.getFullYear() + ". " + (d.getMonth() + 1) + ". " + d.getDate() + ".";
  }

  function ageHuman(pet, age) {
    if (!age || age <= 0) return null;
    if (age <= 1) return Math.round(age * 15);
    if (age <= 2) return Math.round(15 + (age - 1) * 9);
    return Math.round(24 + (age - 2) * (pet === "dog" ? 5 : 4));
  }

  function factor() {
    var base = state.pet === "dog"
      ? { low: 1.4, normal: 1.6, high: 2.0 }
      : { low: 1.2, normal: 1.4, high: 1.6 };
    var f = base[state.act];
    if (state.neut === "no") f += 0.2;
    if ($("#goal").value === "diet") f = state.pet === "dog" ? 1.0 : 0.8;
    return f;
  }

  function renderFeed() {
    var w = parseFloat($("#weight").value) || 0;
    var age = parseFloat($("#age").value) || 0;
    var kcal = parseFloat($("#kcal").value) || 350;
    if (w <= 0) {
      $("#resBody").innerHTML = '<p class="result__sub">체중을 입력해 주세요.</p>';
      return;
    }
    var rer = 70 * Math.pow(w, 0.75);
    var f = factor();
    var mer = rer * f;
    var grams = (mer / kcal) * 100;
    var human = ageHuman(state.pet, age);
    var diet = $("#goal").value === "diet";

    $("#resTitle").textContent = (state.pet === "dog" ? "강아지" : "고양이") + " · 하루 사료량";
    $("#resMeta").textContent = "발행 " + todayLabel() + " · " + nf(w, 1) + "kg · " + nf(kcal) + "kcal/100g";
    $("#resPill").className = "pill pill--rx";
    $("#resPill").textContent = diet ? "감량 기준" : "유지 기준";

    $("#resBody").innerHTML =
      '<div class="result__big">' + nf(grams) + "<small>g / 하루</small></div>" +
      '<p class="result__sub">' + (diet ? "감량을 위한 하루 급여량입니다. 한 달에 체중의 2~3% 정도만 줄이세요." : "현재 체중을 유지하기 위한 하루 급여량입니다.") + "</p>" +
      '<ul class="kv">' +
        '<li><span class="k">하루 필요 열량 (MER)</span><span class="v">' + nf(mer) + " kcal</span></li>" +
        '<li><span class="k">휴식 에너지 (RER)</span><span class="v">' + nf(rer) + " kcal</span></li>" +
        '<li><span class="k">활동 계수</span><span class="v">× ' + nf(f, 2) + "</span></li>" +
        '<li><span class="k">한 끼 (2회 기준)</span><span class="v">' + nf(grams / 2) + " g</span></li>" +
        '<li><span class="k">한 끼 (3회 기준)</span><span class="v">' + nf(grams / 3) + " g</span></li>" +
        '<li><span class="k">하루 물 권장량</span><span class="v">' + nf(w * 50) + "~" + nf(w * 60) + " ml</span></li>" +
        (human ? '<li><span class="k">사람 나이 환산</span><span class="v">약 ' + human + "살</span></li>" : "") +
      "</ul>";

    $("#resDo").innerHTML =
      "<li>하루 <b>" + nf(grams) + "g</b>을 2끼로 나눠 <em>" + nf(grams / 2) + "g</em>씩 급여하세요</li>" +
      "<li>간식은 하루 열량의 <em>10%</em>, 약 " + nf(mer * 0.1) + "kcal까지만 주세요</li>" +
      "<li>물은 하루 <em>" + nf(w * 50) + "~" + nf(w * 60) + "ml</em> 마실 수 있게 준비하세요</li>" +
      "<li>2주마다 체중을 재서 <b>10%</b> 단위로 급여량을 조정하세요</li>";

    $("#resNote").innerHTML = "<b>알아두세요</b> — 사료 봉투에 적힌 급여량보다 계산 결과가 적게 나오는 경우가 많습니다. 봉투 표기는 활동량이 많은 개체를 기준으로 여유 있게 적혀 있기 때문입니다.";

    $("#resFoot").innerHTML = "체중 " + nf(w, 1) + "kg · " + (state.pet === "dog" ? "강아지" : "고양이") + " · 사료 " + nf(kcal) + "kcal/100g 기준<br>개체차와 질환에 따라 달라지는 참고값입니다. 수의사 상담을 우선하세요.";

  }

  function renderRisk() {
    var w = parseFloat($("#weight").value) || 0;
    var key = $("#food").value;
    var food = FOODS[key];
    var amount = parseFloat($("#amount").value) || 0;
    var perKg = state.pet === "cat" ? food.cat : food.dog;
    if (w <= 0 || amount <= 0) {
      $("#riskBody").innerHTML = '<p class="result__sub">체중과 먹은 양을 입력해 주세요.</p>';
      return;
    }
    var limit = perKg * w;           // 이 체중에서 최소 독성 기준량(g)
    var ratio = amount / limit;

    var level, pillClass, color, advice;
    if (ratio < 0.5) {
      level = "안전 범위";
      pillClass = "pill pill--ok";
      advice = "기준량의 " + nf(ratio * 100) + "% 수준입니다. 24시간 동안 구토·설사·기운 없음이 있는지 관찰하세요.";
    } else if (ratio < 1) {
      level = "주의";
      pillClass = "pill pill--warn";
      advice = "기준량에 가까워지고 있습니다. 물을 충분히 마시게 하고 6시간은 증상을 관찰하세요. 걱정되면 병원에 전화 상담하세요.";
    } else if (ratio < 2) {
      level = "위험";
      pillClass = "pill pill--danger";
      advice = "최소 독성 기준량을 넘었습니다. 구토를 유도하지 말고 동물병원에 연락해 진료 시간을 안내받으세요.";
    } else {
      level = "응급";
      pillClass = "pill pill--danger";
      advice = "기준량의 " + nf(ratio, 1) + "배입니다. 즉시 동물병원으로 가야 합니다. 포장지나 남은 음식을 함께 가져가세요.";
    }

    $("#riskPill").className = "pill " + pillClass.replace("pill--ok", "pill--rx").replace("pill--warn", "pill--rx-warn").replace("pill--danger", "pill--rx-danger");
    $("#riskPill").textContent = level;
    $("#riskMeta").textContent = "발행 " + todayLabel() + " · " + food.name;
    $("#riskTitle").textContent = food.name + " · 섭취 위험도";
    $("#riskBody").innerHTML =
      '<div class="result__big">' + nf(ratio * 100) + "<small>% · 기준 대비</small></div>" +
      '<p class="result__sub">' + advice + "</p>" +
      '<ul class="kv">' +
        '<li><span class="k">먹은 양</span><span class="v">' + nf(amount, 1) + " g</span></li>" +
        '<li><span class="k">이 체중의 기준량</span><span class="v">' + nf(limit, 1) + " g <em>" + nf(perKg, 1) + "g/kg</em></span></li>" +
        '<li><span class="k">주요 증상</span><span class="v">' + food.sign + "</span></li>" +
        '<li><span class="k">판정</span><span class="v">' + level + "</span></li>" +
      "</ul>";

    var riskDo;
    if (ratio < 0.5) {
      riskDo =
        "<li><b>24시간</b> 동안 구토·설사·기운 없음이 있는지 지켜보세요</li>" +
        "<li>물을 충분히 마시게 하고 <em>6시간</em>은 눈에 두세요</li>" +
        "<li>증상이 하나라도 보이면 계산과 상관없이 병원으로 가세요</li>";
    } else if (ratio < 1) {
      riskDo =
        "<li>구토를 유도하지 말고 <em>6시간</em>은 증상을 관찰하세요</li>" +
        "<li>물을 충분히 마시게 하고 음식은 잠시 쉬게 하세요</li>" +
        "<li>증상이 보이면 바로 동물병원에 전화해 상담하세요</li>";
    } else {
      riskDo =
        "<li>구토를 유도하지 말고 <b>바로 동물병원</b>에 연락하세요</li>" +
        "<li>먹은 음식의 <b>포장지나 남은 양</b>을 함께 가져가세요</li>" +
        "<li>먹은 시각과 양을 메모해 두면 치료에 도움이 됩니다</li>";
    }
    $("#riskDo").innerHTML = riskDo;
    $("#riskNote").innerHTML = "<b>알아두세요</b> — " + food.note;

    $("#riskFoot").innerHTML = "체중 " + nf(w, 1) + "kg · " + (state.pet === "dog" ? "강아지" : "고양이") + " 기준<br>문헌의 최소 독성 용량을 바탕으로 한 참고값입니다. 증상이 있으면 계산과 무관하게 즉시 병원에 가세요.";

  }

  function init() {
    $$("#petSeg button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.pet = b.getAttribute("data-pet");
        $$("#petSeg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        renderFeed(); renderRisk();
      });
    });
    $$("#activitySeg button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.act = b.getAttribute("data-act");
        $$("#activitySeg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        renderFeed();
      });
    });
    $$("#neutSeg button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.neut = b.getAttribute("data-neut");
        $$("#neutSeg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        renderFeed();
      });
    });
    ["#weight", "#age", "#kcal", "#goal"].forEach(function (sel) {
      $(sel).addEventListener("input", function () { renderFeed(); renderRisk(); });
      $(sel).addEventListener("change", function () { renderFeed(); renderRisk(); });
    });
    $("#feedForm").addEventListener("submit", function (e) {
      e.preventDefault();
      renderFeed();
      $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#riskForm").addEventListener("submit", function (e) {
      e.preventDefault();
      renderRisk();
      $("#riskResult").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#food").addEventListener("change", renderRisk);
    $("#amount").addEventListener("input", renderRisk);

    renderFeed();
    renderRisk();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
