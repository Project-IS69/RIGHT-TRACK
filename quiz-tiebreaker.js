window.renderQuizTieBreaker = function (options) {
  const { result, tiedPlans, allAnswersEqual, getRankedPlans, onRetry, onResolved } = options;
  result.replaceChildren();
  result.hidden = false;

  const warning = document.createElement("p");
  warning.className = "rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900";
  warning.textContent = allAnswersEqual
    ? "คำตอบของคุณมีระดับคะแนนเท่ากันทั้งหมด ทำให้ระบบไม่สามารถแยกความถนัดเฉพาะทางได้ กรุณาประเมินใหม่อีกครั้งโดยเปรียบเทียบสิ่งที่ชอบ 'มากที่สุด' กับสิ่งที่ชอบ 'รองลงมา' หรือใช้ตัวช่วยด้านล่าง"
    : "คะแนนอันดับ 1 เสมอกัน โปรดใช้เกรด ความสนใจ หรือ MBTI ที่ทราบ เพื่อช่วยแยกแผนที่เหมาะสม";

  const tiedIds = tiedPlans.map((plan) => plan.planId);
  const focusGroups = [
    { id: "stem", label: "สายคำนวณ / วิจัย / เทคโนโลยี (ห้อง 1–5)", rooms: ["h1", "h2", "h3", "h4", "h5"] },
    { id: "business", label: "สายบริหาร / ธุรกิจ / การบริการ (ห้อง 6–7)", rooms: ["h6", "h7"] },
    { id: "law-language", label: "สายกฎหมาย / การปกครอง / ภาษา (ห้อง 8–10)", rooms: ["h8", "h9", "h10"] },
    { id: "arts", label: "สายปฏิบัติ / กีฬา / ศิลปะ / ดนตรี (ห้อง 11)", rooms: ["h11"] }
  ].filter((group) => tiedIds.some((planId) => group.rooms.includes(planId)));

  const form = document.createElement("form");
  form.className = "mt-5 space-y-5";

  if (focusGroups.length > 1) {
    const groupFieldset = document.createElement("fieldset");
    groupFieldset.className = "space-y-2";
    const groupLegend = document.createElement("legend");
    groupLegend.className = "mb-2 text-sm font-bold text-purple-950";
    groupLegend.textContent = "ถ้าต้องเลือกหนึ่งกลุ่ม คุณอยากเรียนสายไหนมากที่สุด?";
    groupFieldset.append(groupLegend);

    focusGroups.forEach((group) => {
      const label = document.createElement("label");
      label.className = "flex cursor-pointer items-start gap-3 rounded-xl border border-pink-100 p-3 text-sm leading-6 text-purple-900 hover:bg-pink-50";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "focusGroup";
      input.value = group.id;
      input.required = true;
      input.className = "mt-1 h-4 w-4 accent-pink-500";
      const text = document.createElement("span");
      text.textContent = group.label;
      label.append(input, text);
      groupFieldset.append(label);
    });
    form.append(groupFieldset);
  }

  const detailsHeading = document.createElement("h4");
  detailsHeading.className = "text-sm font-bold text-purple-950";
  detailsHeading.textContent = "ข้อมูลเสริม (ไม่บังคับ)";
  form.append(detailsHeading);

  const detailsHelp = document.createElement("p");
  detailsHelp.className = "-mt-3 text-xs leading-5 text-purple-800/70";
  detailsHelp.textContent = "กรอกเฉพาะข้อมูลที่ทราบ เกรดและ MBTI สามารถเว้นว่างได้";
  form.append(detailsHelp);

  const mbtiLabel = document.createElement("label");
  mbtiLabel.className = "block text-sm text-purple-900";
  mbtiLabel.textContent = "MBTI ของคุณ ถ้าทราบ";
  const mbtiInput = document.createElement("input");
  mbtiInput.name = "mbti";
  mbtiInput.type = "text";
  mbtiInput.maxLength = 4;
  mbtiInput.autocomplete = "off";
  mbtiInput.placeholder = "เช่น INTJ";
  mbtiInput.className = "mt-2 block w-full max-w-xs rounded-xl border border-purple-200 px-3 py-2 uppercase outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100";
  mbtiLabel.append(mbtiInput);
  form.append(mbtiLabel);

  const gradeFields = [
    ["science", "วิทยาศาสตร์"],
    ["math", "คณิตศาสตร์"],
    ["english", "ภาษาอังกฤษ"],
    ["thai", "ภาษาไทย"],
    ["social", "สังคมศึกษา"],
    ["gpax", "GPAX 5 ภาคเรียน"]
  ];
  const gradeGrid = document.createElement("div");
  gradeGrid.className = "grid gap-3 sm:grid-cols-2 lg:grid-cols-3";
  gradeFields.forEach(([key, labelText]) => {
    const label = document.createElement("label");
    label.className = "text-xs font-medium text-purple-900";
    label.textContent = labelText;
    const input = document.createElement("input");
    input.name = `grade-${key}`;
    input.type = "number";
    input.min = "0";
    input.max = "4";
    input.step = "0.01";
    input.placeholder = "0.00–4.00";
    input.className = "mt-1 block w-full rounded-xl border border-purple-200 px-3 py-2 text-sm outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100";
    label.append(input);
    gradeGrid.append(label);
  });
  form.append(gradeGrid);

  const error = document.createElement("p");
  error.className = "text-sm text-red-700";
  error.setAttribute("role", "alert");

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "rounded-xl bg-pink-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-pink-600";
  submit.textContent = "ดูผลแนะนำ 3 อันดับ";
  form.append(error, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    resolveTie(event.currentTarget);
  });

  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.className = "ml-2 rounded-xl border border-pink-200 px-4 py-3 text-sm font-semibold text-pink-700 transition hover:bg-pink-50";
  retryButton.textContent = "เริ่มตอบใหม่";
  retryButton.addEventListener("click", onRetry);

  result.append(warning, form, retryButton);

  function resolveTie(activeForm) {
    const formData = new FormData(activeForm);
    const mbti = String(formData.get("mbti") || "").trim().toUpperCase();
    if (mbti && !/^[EI][SN][TF][JP]$/.test(mbti)) {
      error.textContent = "กรอก MBTI เป็นตัวอักษร 4 ตัว เช่น INTJ หรือเว้นว่างไว้";
      return;
    }

    const selectedGroupId = formData.get("focusGroup") || focusGroups[0]?.id;
    const selectedGroup = focusGroups.find((group) => group.id === selectedGroupId);
    const candidateIds = selectedGroup
      ? selectedGroup.rooms
      : tiedIds;
    const grades = {};
    ["science", "math", "english", "thai", "social", "gpax"].forEach((subject) => {
      const value = formData.get(`grade-${subject}`);
      if (value !== null && value !== "") grades[subject] = Number(value);
    });

    let candidates = getRankedPlans().filter((plan) => candidateIds.includes(plan.planId));
    const gradeEligible = candidates.filter(({ planId }) => {
      const requirements = window.quizPlanGradeRequirements[planId] || {};
      return Object.entries(requirements).every(([subject, minimum]) => {
        return grades[subject] === undefined || grades[subject] >= minimum;
      });
    });
    const notes = [];
    if (gradeEligible.length > 0) {
      if (gradeEligible.length < candidates.length) notes.push("ตัดแผนที่ไม่ผ่านเกณฑ์เกรดขั้นต่ำที่ระบุออกแล้ว");
      candidates = gradeEligible;
    } else if (Object.keys(grades).length > 0) {
      notes.push("เกรดที่กรอกไม่ผ่านเกณฑ์ขั้นต่ำของแผนในกลุ่มนี้ จึงแสดงตัวเลือกในกลุ่มไว้ให้พิจารณา");
    }

    const gradeScores = candidates.map(({ planId }) => {
      const focusSubjects = window.quizPlanGradeFocus[planId] || [];
      if (focusSubjects.length === 0 || !focusSubjects.every((subject) => grades[subject] !== undefined)) return null;
      return focusSubjects.reduce((total, subject) => total + grades[subject], 0) / focusSubjects.length;
    });
    const canCompareGrades = gradeScores.length > 0 && gradeScores.every((score) => score !== null);
    const matchingMbti = candidates.filter(({ planId }) => {
      return mbti && window.roomMbtiProfiles[`ห้อง ${planId.slice(1)}`].includes(mbti);
    });
    if (mbti && matchingMbti.length === 0) notes.push(`ไม่พบห้องที่ระบุ MBTI ${mbti} ในกลุ่มนี้ จึงจัดอันดับจากคำตอบและเกรดแทน`);

    const gradeScoreByPlan = new Map(candidates.map((plan, index) => [plan.planId, gradeScores[index]]));
    candidates.sort((first, second) => {
      if (canCompareGrades && gradeScoreByPlan.get(first.planId) !== gradeScoreByPlan.get(second.planId)) {
        return gradeScoreByPlan.get(second.planId) - gradeScoreByPlan.get(first.planId);
      }
      const firstMatchesMbti = matchingMbti.some((plan) => plan.planId === first.planId);
      const secondMatchesMbti = matchingMbti.some((plan) => plan.planId === second.planId);
      if (firstMatchesMbti !== secondMatchesMbti) return Number(secondMatchesMbti) - Number(firstMatchesMbti);
      return second.average - first.average;
    });

    if (mbti && matchingMbti.length > 0) notes.push(`จัดห้องที่ตรงกับ MBTI ${mbti} ไว้ก่อนในอันดับที่คะแนนเกรดเสมอกัน`);
    const note = ["ผลนี้เป็นแนวทางเบื้องต้น เกณฑ์เกรดอ้างอิงจากข้อมูลของแต่ละแผนและควรตรวจประกาศล่าสุด", ...notes].join(" ");
    onResolved(candidates.slice(0, 3), note);
  }
};
Displaying quiz-questions.js.
