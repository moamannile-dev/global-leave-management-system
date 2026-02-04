const lookupForm = document.getElementById("lookup-form");
const lookupResult = document.getElementById("lookup-result");
const uploadStatus = document.getElementById("upload-status");
const dataFile = document.getElementById("data-file");
const clearDataButton = document.getElementById("clear-data");

const STORAGE_KEY = "leave-data";

const parseCsv = (text) => {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(",").map((cell) => cell.trim()));

  if (rows.length === 0) {
    return [];
  }

  const [firstRow] = rows;
  const hasHeader =
    firstRow[0]?.toLowerCase() === "code" && firstRow[1]?.toLowerCase() === "id";

  const dataRows = hasHeader ? rows.slice(1) : rows;

  return dataRows
    .filter((row) => row.length >= 3)
    .map((row) => ({
      code: row[0],
      id: row[1],
      balance: row[2],
      name: row[3] || "",
    }));
};

const loadData = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return [];
  }
};

const saveData = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const setStatus = (element, message, type) => {
  element.textContent = message;
  element.classList.remove("success", "error");
  if (type) {
    element.classList.add(type);
  }
};

const renderLookup = (entry) => {
  if (!entry) {
    setStatus(
      lookupResult,
      "لم يتم العثور على بيانات مطابقة. تأكد من الكود ورقم البطاقة.",
      "error"
    );
    return;
  }

  const namePart = entry.name ? ` (${entry.name})` : "";
  setStatus(
    lookupResult,
    `الرصيد المتاح${namePart}: ${entry.balance} يوم`,
    "success"
  );
};

lookupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(lookupForm);
  const workerCode = formData.get("workerCode").trim();
  const nationalId = formData.get("nationalId").trim();

  const records = loadData();
  const match = records.find(
    (record) => record.code === workerCode && record.id === nationalId
  );

  renderLookup(match);
});

dataFile.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) {
    return;
  }

  const text = await file.text();
  const records = parseCsv(text);

  if (records.length === 0) {
    setStatus(uploadStatus, "الملف لا يحتوي على بيانات صالحة.", "error");
    return;
  }

  saveData(records);
  setStatus(uploadStatus, `تم حفظ ${records.length} سجل بنجاح.`, "success");
  dataFile.value = "";
});

clearDataButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  setStatus(uploadStatus, "تم مسح البيانات المحفوظة.", "success");
  setStatus(lookupResult, "", null);
});

const storedRecords = loadData();
if (storedRecords.length) {
  setStatus(uploadStatus, `تم تحميل ${storedRecords.length} سجل محفوظ.`, "success");
}
