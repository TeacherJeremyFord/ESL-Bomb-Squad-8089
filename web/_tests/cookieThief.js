(async () => { try {
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const M = document.getElementById("m"), inp = M.querySelector("input"), set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  const enter = async (v) => { set.call(inp, v); inp.dispatchEvent(new Event("input", { bubbles: true })); await sleep(30);
    [...M.querySelectorAll("button")].find(x => x.textContent === "SHOW").click(); await sleep(80); };
  await enter("1234");
  HLOG(`bad number: miss="${M.querySelector(".ct-miss p")?.textContent}" case=${!!M.querySelector(".ct-case")}`);
  const code = document.querySelector(".lr-plate b").textContent; await enter(code);
  HLOG(`good ${code}: miss=${!!M.querySelector(".ct-miss")} case="${M.querySelector(".ct-case h4")?.textContent}" lines=${M.querySelectorAll(".ct-case p").length}`);
  HLOG("DONE");
} catch (e) { HLOG("TEST ERROR " + e.message); } })();
