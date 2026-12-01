// settings.js — the reset button on settings.html

function initSettings() {
  // Replace all data with the sample data, after asking first
  document.getElementById("reset-btn").addEventListener("click", async () => {
    const sure = confirm("Replace all your data with the sample data? This cannot be undone.");
    if (!sure) return;

    await saveData(makeSampleData());
    toast("Sample data restored.", "success");
  });
}

initSettings();
