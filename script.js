const STORAGE_KEY = "leaveData";

const dataFileInput = document.getElementById("data-file");
const clearButton = document.getElementById("clear-data");
const lookupForm = document.getElementById("lookup-form");
const result = document.getElementById("result");

const normalizeValue = (value) => value?.toString().trim();

const setResult = (message, type = "") => {
  result.textContent = message;
  result.className = `result ${type}`.trim();
};

const parseCSV = (text) => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return [];
  }

  const headers = lines[0].split(",").map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((value) => value.trim());
    return headers.reduce((acc, header, index) => {
      acc[header] = values[index] ?? "";
      return acc;
    }, {});
  });
};

const saveData = (records) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
};

const loadData = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
};

const handleFile = async (file) => {
  const text = await file.text();
  const extension = file.name.split(".").pop()?.toLowerCase();
  let data = [];

  if (extension === "csv") {
    data = parseCSV(text);
  } else if (extension === "json") {
    data = JSON.parse(text);
  }

  if (!Array.isArray(data) || data.length === 0) {
    setResult("تعذر قراءة البيانات. تأكد من التنسيق.", "error");
    return;
  }

  saveData(data);
  setResult("تم حفظ البيانات بنجاح.", "success");
};

dataFileInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  handleFile(file).catch(() => {
    setResult("حدث خطأ أثناء قراءة الملف.", "error");
  });
});

clearButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  setResult("تم مسح البيانات المخزنة.", "success");
});

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = loadData();
  if (!data.length) {
    setResult("لم يتم رفع أي بيانات بعد.", "error");
    return;
  }

  const formData = new FormData(lookupForm);
  const code = normalizeValue(formData.get("employeeCode"));
  const card = normalizeValue(formData.get("cardNumber"));

  const match = data.find(
    (entry) =>
      normalizeValue(entry.employeeCode) === code &&
      normalizeValue(entry.cardNumber) === card
  );

  if (!match) {
    setResult("لم يتم العثور على بيانات مطابقة.", "error");
    return;
  }

  const balance = normalizeValue(match.leaveBalance) ?? "0";
  const name = normalizeValue(match.employeeName) ?? "";
  setResult(
    `مرحبًا ${name}. رصيد إجازاتك الحالي هو ${balance} يوم.`,
    "success"
  );
});

setResult("يرجى رفع البيانات أولاً ثم إدخال الكود ورقم البطاقة.");
