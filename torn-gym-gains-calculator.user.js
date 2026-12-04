// ==UserScript==
// @name         Torn Gym Gains Calculator
// @namespace    https://www.torn.com/profiles.php?XID=1632938
// @version      1.16.0
// @description  Gym gains calculator in a drop-down above the gym on the Torn gym page. Pulls your stats, Happy, gym and perks from the Torn API.
// @author       _BraD_ [1632938]
// @copyright    2026, _BraD_ [1632938]. All rights reserved.
// @license      Proprietary - All rights reserved. No permission to copy or modify.
// @match        https://www.torn.com/gym.php*
// @run-at       document-idle
// @grant        none
// @connect      api.torn.com
// @downloadURL  https://raw.githubusercontent.com/BraD-Torn/torn-scripts/main/torn-gym-gains-calculator.user.js
// @updateURL    https://raw.githubusercontent.com/BraD-Torn/torn-scripts/main/torn-gym-gains-calculator.user.js
// ==/UserScript==

/*
 * Torn Gym Gains Calculator
 * Copyright (c) 2026 _BraD_ [1632938]. All rights reserved.
 *
 * This script is proprietary. You may install and use it for your own
 * personal use only. No permission is granted to copy, modify, merge,
 * publish, distribute, sublicense or sell this script or any part of it,
 * in original or modified form, without prior written permission from
 * the author, _BraD_ [1632938].
 *
 * THE SCRIPT IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
 */

(function(){
function tgcMain(){
"use strict";
if(!/\/gym\.php/.test(location.pathname)) return;
if(document.getElementById("tgc-host")) return;

const host=document.createElement("div");
host.id="tgc-host";
host.style.cssText="display:block;margin:0 0 10px;";
function findGymAnchor(){
  return document.querySelector("#gymroot")
      || document.querySelector("[class*='gymContentWrapper']")
      || document.querySelector("[class*='gymContent']")
      || document.querySelector("[class*='gym___']");
}
function mount(){
  const a=findGymAnchor();
  if(a&&a.parentNode){ a.parentNode.insertBefore(host,a); return true; }
  return false;
}
if(!mount()){
  const mo=new MutationObserver(()=>{ if(mount()) mo.disconnect(); });
  mo.observe(document.body,{childList:true,subtree:true});
  setTimeout(()=>{ if(!host.isConnected){ mo.disconnect();
    const c=document.querySelector(".content-wrapper")||document.querySelector("#mainContainer")||document.body;
    const title=c.querySelector(".content-title");
    if(title&&title.nextSibling) title.parentNode.insertBefore(host,title.nextSibling); else c.prepend(host);
  }},10000);
}
const root=host.attachShadow({mode:"open"});
root.innerHTML=`<style>
:host{all:initial}
.tgc{
  --bg:#14161a; --panel:#1d2026; --panel2:#252930; --line:#333842; --text:#e6e8eb; --muted:#9aa1ab;
  --accent:#7cc36e; --accent2:#5aa0d8; --warn:#e0a84a; --bad:#e06a5a;
}
*{box-sizing:border-box}
.tgc{margin:0;background:var(--bg);color:var(--text);font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
header{padding:20px 20px 8px;max-width:1200px;margin:0 auto}
h1{margin:0 0 4px;font-size:22px}
header p{margin:0;color:var(--muted);font-size:13px}
main{max-width:1200px;margin:0 auto;padding:12px 20px 40px;display:flex;flex-direction:column;gap:16px}

.col{display:contents}
[hidden]{display:none!important}
.tabhead{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 0}
.tabhead .tabs{max-width:1200px;margin:0 auto;padding:0 20px;flex-wrap:wrap}
.summary{max-width:1200px;margin:0 auto;padding:8px 20px 0;font-size:12px;color:var(--muted)}
.summary b{color:var(--text);font-weight:600}
section{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:14px 16px}
section h2{margin:0 0 10px;font-size:15px;display:flex;justify-content:space-between;align-items:center}
section h2 small{font-weight:400;color:var(--muted);font-size:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px 12px}
label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--muted)}
label.chk{flex-direction:row;align-items:center;gap:8px;color:var(--text);font-size:13px;padding-top:18px}
input[type=text],input[type=number],input[type=password],select{background:var(--panel2);border:1px solid var(--line);color:var(--text);border-radius:6px;padding:7px 8px;font:inherit;width:100%}
input:focus,select:focus{outline:2px solid var(--accent2);outline-offset:-1px}
.hint{font-size:12px;color:var(--muted);margin:8px 0 0}
.warn{color:var(--warn)} .bad{color:var(--bad)} .good{color:var(--accent)}
.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kpi{background:var(--panel2);border-radius:8px;padding:10px 12px}
.kpi .k{font-size:12px;color:var(--muted)}
.kpi .v{font-size:20px;font-weight:650;margin-top:2px;font-variant-numeric:tabular-nums}
.kpi .s{font-size:12px;color:var(--muted)}
.kpi.big{grid-column:1/-1}
.kpi.big .v{font-size:26px;color:var(--accent)}
input.wi{width:90px;padding:4px 6px;text-align:right}
table{width:100%;border-collapse:collapse;color:inherit;font-size:inherit;font-variant-numeric:tabular-nums}
td,th{padding:5px 6px;border-bottom:1px solid var(--line);text-align:right}
td:first-child,th:first-child{text-align:left;color:var(--muted)}
th{font-size:12px;color:var(--muted);font-weight:500}
tr.total td{font-weight:650;color:var(--text);border-bottom:none}
#chart{width:100%;height:220px;display:block}
.msgs p{margin:4px 0;font-size:13px}
.tabs{display:flex;gap:6px;margin-bottom:10px}
.tabs button{background:var(--panel2);border:1px solid var(--line);color:var(--text);padding:6px 10px;border-radius:6px;cursor:pointer;font:inherit}
.tabs button.on{background:var(--accent2);border-color:var(--accent2);color:#0d1117}
button.reset{background:none;border:1px solid var(--line);color:var(--muted);border-radius:6px;padding:4px 8px;cursor:pointer;font:inherit;font-size:12px}
footer{max-width:1200px;margin:0 auto;padding:0 20px 30px;color:var(--muted);font-size:12px}

.tgc{container-type:inline-size;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.bar{display:flex;align-items:stretch;background:linear-gradient(#2a2f37,#1d2026);color:var(--text);font:600 14px system-ui,sans-serif}
.bar .toggle{all:unset;box-sizing:border-box;flex:1;min-width:0;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;cursor:pointer;color:var(--text);font:inherit}
.bar .toggle:hover,.bar .gearbtn:hover{background:#2c323b}
.bar .gearbtn{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:6px;padding:0 14px;cursor:pointer;color:var(--muted);font:400 13px system-ui,sans-serif;border-left:1px solid var(--line)}
.bar .gearbtn.on{color:var(--accent2)}
.bar .sub{font-weight:400;color:var(--muted);font-size:12px;margin-left:8px}
.bar .arrow{transition:transform .15s}
.tgc.open .bar .arrow{transform:rotate(180deg)}
.body{display:none;max-height:80vh;overflow:auto;border-top:1px solid var(--line)}
.tgc.open .body{display:block}
.btn{background:var(--accent2);border:none;color:#0d1117;border-radius:6px;padding:7px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}
.btn.ghost{background:none;border:1px solid var(--line);color:var(--muted);font-weight:400}
.apiwrap{max-width:1200px;margin:0 auto;padding:12px 20px 0}
.apirow{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}
.apirow label{flex:1 1 220px}
#apiStatus{margin-top:8px;font-size:12px}
#apiStatus ul{margin:4px 0 0;padding-left:18px;color:var(--muted)}
.lic{margin-top:6px}
.guide h3{margin:16px 0 6px;font-size:14px}
.guide p,.guide li{font-size:13px;margin:4px 0}
.guide ol,.guide ul{margin:4px 0;padding-left:20px}
.guide table{margin-top:6px}
.guide td:first-child{color:var(--text)}
.guide td,.guide th{text-align:left}
.callout{background:var(--panel2);border-left:3px solid var(--accent);border-radius:6px;padding:10px 12px;font-size:13px}
.callout.warn{border-left-color:var(--warn);color:var(--text)}
.callout.bad{border-left-color:var(--bad);color:var(--text)}
</style>
<div class="tgc" id="tgcPanel">
<div class="bar"><button class="toggle" id="tgcToggle" type="button"><span>Gym Gains Calculator<span class="sub" id="barSub"></span></span><span class="arrow">▾</span></button><button class="gearbtn" id="tgcGear" type="button" title="Torn API key and settings">⚙ Settings</button></div>
<div class="body">
<header>
  <h1>Torn Gym Gains Calculator</h1>
  <p>Gains per train use the community formula (Vladar's Training Gains Explained v2.0), simulated one train at a time with Happy drain. You can type numbers like <b>380m</b>, <b>1b</b> or <b>250k</b>.</p>
</header>

<div class="tabhead">
  <div class="tabs" id="tabBar"></div>
  <div class="summary" id="tabSummary"></div>
</div>
<main>
  <section data-tab="api">
    <h2>Settings · Torn API <small>fills in your stats</small></h2>
    <div class="apirow">
      <label>API key (Limited access)<input type="password" id="apiKey" autocomplete="off" placeholder="Paste your key"></label>
      <button class="btn" id="apiFetch" type="button">Save &amp; pull stats</button>
      <button class="btn ghost" id="apiForget" type="button">Forget key</button>
    </div>
    <label class="chk" style="padding-top:8px"><input type="checkbox" id="apiAuto" checked> Pull stats automatically when the gym page opens</label>
    <div id="apiStatus" class="hint">Make a Limited access key in Torn under Settings → API Keys. The key is stored only in this browser and is sent only to api.torn.com.</div>
  </section>
<div class="col">
  <section data-tab="stat">
    <h2>Stat &amp; gym <button class="reset" id="resetBtn" type="button">Reset all</button></h2>
    <div class="grid">
      <label>Stat
        <select id="stat">
          <option value="str">Strength</option>
          <option value="spd" selected>Speed</option>
          <option value="def">Defense</option>
          <option value="dex">Dexterity</option>
        </select>
      </label>
      <label>Current stat<input type="text" id="cur" value="380m"></label>
      <label>Target stat<input type="text" id="target" value="1b"></label>
      <label>Gym preset
        <select id="gym"></select>
      </label>
      <label>Gym dots (this stat)<input type="number" id="dots" step="0.1" value="7.3"></label>
      <label>Energy per train<input type="number" id="eTrain" step="5" value="10"></label>
    </div>
    <p class="hint">Preset dots and energy per train are community figures. Check them on your gym page. Specialist gyms have stat-ratio entry rules.</p>
    <p class="hint good" id="gymFollow"></p>
  </section>

  <section data-tab="happy">
    <h2>Happy</h2>
    <div class="grid">
      <label>Daily training Happy<input type="text" id="hRoutineV2" value="" placeholder="= max Happy"></label>
      <label>Max Happy (property)<input type="text" id="hBase" value="5025"></label>
      <label>Candies used<input type="number" id="candyN" value="0" min="0"></label>
      <label>Happy per candy<input type="number" id="candyV" value="250"></label>
      <label>eDVDs used<input type="number" id="edvdN" value="0" min="0"></label>
      <label>Happy per eDVD<input type="number" id="edvdV" value="2500"></label>
      <label>EVL stock Happy
        <select id="evl"><option value="0">None</option><option value="1000">Tier 1 (1,000)</option><option value="2000">Tier 2 (2,000)</option><option value="3000">Tier 3 (3,000)</option></select>
      </label>
      <label class="chk"><input type="checkbox" id="ecstasy"> Ecstasy (×2 Happy)</label>
      <label class="chk"><input type="checkbox" id="adultNov"> 10★ Adult Novelties (×2 eDVD)</label>
    </div>
    <p class="hint">"Daily training Happy" is the Happy you start each normal session with. Leave it blank to use your natural max Happy bar. The other fields build a one-off Happy jump for the jump panel. Happy is capped at 99,999. Each train drains about 0.5 Happy per energy.</p>
  </section>

  <section data-tab="perks">
    <h2>Gym gain perks <small>% bonuses</small></h2>
    <div class="grid">
      <label>Faction Steadfast %<input type="number" id="pSteadfast" value="0" step="1"></label>
      <label>Education (all stats) %<input type="number" id="pEduAll" value="0" step="1"></label>
      <label>Education (this stat) %<input type="number" id="pEduStat" value="0" step="1"></label>
      <label>Job perk %<select id="pJob">
        <option value="0">None</option>
        <option value="3">10★ Fitness Center (+3%)</option>
        <option value="custom">Custom…</option>
      </select></label>
      <label>Custom job %<input type="number" id="pJobCustom" value="0" step="1"></label>
      <label>Book %<select id="pBook"><option value="0">None</option><option value="20">+20%</option><option value="30">+30%</option></select></label>
      <label>Property / other %<input type="number" id="pOther" value="0" step="1"></label>
      <label class="chk"><input type="checkbox" id="sneakers"> Sports Sneakers (+5% Speed)</label>
      <label>Combine perks
        <select id="combine"><option value="mult">Multiply (default)</option><option value="add">Add together</option></select>
      </label>
    </div>
    <p class="hint" id="perkLine"></p>
  </section>

  <section data-tab="energy">
    <h2>Daily energy <small>sustainable per day</small></h2>
    <div class="grid">
      <label class="chk"><input type="checkbox" id="donator" checked> Donator / subscriber (150 E bar)</label>
      <label>Natural regen captured %<input type="number" id="regenPct" value="100" min="0" max="100"></label>
      <label>Xanax per day (250 E)<input type="number" id="xan" value="1" min="0" step="1"></label>
      <label>Points refills per day<input type="number" id="refill" value="1" min="0" step="1"></label>
      <label>FHCs per day<input type="number" id="fhc" value="0" min="0" step="1"></label>
      <label>Energy cans per day<input type="number" id="cans" value="0" min="0" step="1"></label>
      <label>Energy per can<input type="number" id="canE" value="25" min="0"></label>
      <label>Can boost % (faction/job)<input type="number" id="canBoost" value="0" min="0"></label>
      <label>Mc Smoogle E per week<input type="number" id="mcs" value="0" min="0" step="100"></label>
      <label>Other energy per day<input type="number" id="otherE" value="0" min="0"></label>
      <label>Training sessions per day<input type="number" id="sessions" value="3" min="1" step="1"></label>
      <label>Can cooldown (h)<input type="number" id="cdCan" value="2" step="0.5"></label>
      <label>FHC cooldown (h)<input type="number" id="cdFhc" value="6" step="0.5"></label>
    </div>
    <p class="hint">A points refill and an FHC each give one full bar. Booster cooldown wears off at 1 hour per hour, so you can sustain at most 24 h of booster cooldown per day. Restaurant jobs and faction perks raise the cap, which lets you stack bigger bursts but not use more per day.</p>
    <div class="msgs" id="energyMsgs"></div>
  </section>

  <section data-tab="prices">
    <h2>Prices <small>from the item market</small></h2>
    <div hidden>
      <input type="text" id="cXan" value="0"><input type="text" id="cRefill" value="0"><input type="text" id="cFhc" value="0">
      <input type="text" id="cCan" value="0"><input type="text" id="cCandy" value="0"><input type="text" id="cEdvd" value="0">
      <input type="text" id="cEcs" value="0"><input type="text" id="cPoint" value="0"><input type="number" id="ptsRefill" value="30">
      <input type="checkbox" id="liveOn" checked>
    </div>
    <div class="msgs" id="liveStatus"><p class="hint">Needs your API key (⚙ Settings).</p></div>
    <div class="grid" style="margin-top:10px">
      <label>Energy can type<select id="canType"><option value="">Pull items list first</option></select></label>
      <label>Candy type<select id="candyType"><option value="">Pull items list first</option></select></label>
    </div>
    <button class="btn ghost" id="liveNow" type="button" style="margin-top:10px">Refresh prices now</button>
    <p class="hint">Prices are the cheapest item market listings, refreshed every 30 minutes. A points refill is priced at 30 points. Energy cans default to the cheapest 30E can; picking a can or candy type also sets its energy or Happy.</p>
    <h2 style="margin-top:14px">Total cost</h2>
    <table id="costTable"></table>
  </section>

</div>

<div class="col">
  <section data-tab="proj">
    <h2>Long-term projection</h2>
    <div class="kpis">
      <div class="kpi big"><div class="k">Time to target</div><div class="v" id="kTime">–</div><div class="s" id="kEta"></div></div>
      <div class="kpi"><div class="k">Gain per energy now</div><div class="v" id="kPerE">–</div><div class="s" id="kPerEs"></div></div>
      <div class="kpi"><div class="k">Gain per day now</div><div class="v" id="kPerDay">–</div><div class="s" id="kPerDays"></div></div>
      <div class="kpi"><div class="k">Energy per day</div><div class="v" id="kEDay">–</div><div class="s" id="kTrains"></div></div>
      <div class="kpi"><div class="k">Cost per day</div><div class="v" id="kCost">–</div><div class="s" id="kCostTot"></div></div>
    </div>
    <svg id="chart" viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="Projected stat over time"></svg>
    <p class="hint" id="chartNote"></p>
    <p class="hint" id="projNote"></p>
  </section>

  <section data-tab="ebreak">
    <h2>Energy breakdown <small>per day</small></h2>
    <table id="eTable"></table>
    <p class="hint" id="eNote"></p>
  </section>

  <section data-tab="jump">
    <h2>Happy jump (one session)</h2>
    <div class="grid">
      <label class="chk"><input type="checkbox" id="donatorJ" checked> Donator / subscriber (150 E bar)</label>
      <label>Xanax for the stack<input type="number" id="jXan4" value="4" min="0" step="1"></label>
      <label class="chk"><input type="checkbox" id="jRefill" checked> Points refill after the stack</label>
      <label>Energy to train (override)<input type="text" id="jumpE2" value="" placeholder="auto"></label>
    </div>
    <p class="hint" id="jStack"></p>
    <table id="jumpTable" style="margin-top:10px"></table>
    <p class="hint">Assumes you start stacking from 0 E: 4 Xanax takes you to the 1,000 E cap, then a points refill adds a full bar (100 E, or 150 E with donator status). Natural regen stops at your bar max, so it doesn't add to the stack. The donator box is the same one as on the Energy tab. Compares the stack trained at your jump Happy with the same energy trained at your daily Happy, then takes off the natural regen you lose while sitting over your bar max for the stack (about 7 h per Xanax cooldown). Leave the override blank to use the stack worked out above.</p>
  </section>

  <section data-tab="calc">
    <h2>Calculator <small>enter amounts to compare</small></h2>
    <table id="whatIf">
      <tr><th>Change</th><th>Amount</th><th>Days saved</th></tr>
      <tr><td>Xanax per day</td><td><input type="number" class="wi" id="wt_xan" value="" min="0" step="1"></td><td id="wiS_xan">–</td></tr>
      <tr><td>Refills per day</td><td><input type="number" class="wi" id="wt_refill" value="" min="0" step="1"></td><td id="wiS_refill">–</td></tr>
      <tr><td>FHCs per day</td><td><input type="number" class="wi" id="wt_fhc" value="" min="0" step="1"></td><td id="wiS_fhc">–</td></tr>
      <tr><td>Cans per day</td><td><input type="number" class="wi" id="wt_cans" value="" min="0" step="1"></td><td id="wiS_cans">–</td></tr>
      <tr><td>Gym perks %</td><td><input type="number" class="wi" id="wc_perkT" value="" step="1"></td><td id="wiS_perk">–</td></tr>
      <tr><td>Gym dots</td><td><input type="number" class="wi" id="wc_dots" value="" step="0.1"></td><td id="wiS_dots">–</td></tr>
      <tr><td>Training Happy</td><td><input type="number" class="wi" id="wc_happy" value="" step="1000"></td><td id="wiS_happy">–</td></tr>
      <tr class="total"><td>All together</td><td></td><td id="wiS_all">–</td></tr>
      <tr class="total"><td>Time to target with all of the above</td><td></td><td id="wiT_all">–</td></tr>
      <tr><td>Time to target without any of them</td><td></td><td id="wiT_none">–</td></tr>
    </table>
    <div class="msgs" id="wiMsgs"></div>
    <p class="hint">Days saved: how many days sooner you reach your target than if you used none of that item. For gym dots and Happy, it's compared with your current setup. "All together" is compared with using no Xanax, refills, FHCs, cans or perks. Rows start at your current setup (in grey); type a number to compare, clear it to go back. Hover over a days-saved figure to see the time without it.</p>
  </section>

  <section data-tab="guide" class="guide">
    <h2>Training guide <small>from Hank's and Baldr's guides</small></h2>

    <div class="callout" id="gJump">Your happy jump check appears here once the calculator has run.</div>

    <h3>What a happy jump is</h3>
    <p>Gym gains depend heavily on your Happy when you train, and Happy matters most while your stats are low. A happy jump pushes Happy far above its normal max for a short time and spends a big stack of energy while it's high. Happy above your max drops back to max at the next reset, every 15 minutes at <b>:00, :15, :30 and :45</b> Torn time, so the whole train has to fit between two resets.</p>

    <h3>Before your first jump</h3>
    <ul>
      <li>Be at least <b>level 15</b>, so you can fly to rehab if you overdose.</li>
      <li>Live in a <b>Private Island</b> (about 5,025 max Happy). Below that the jump isn't worth the cost.</li>
      <li>Have the full set ready before you start: 4 Xanax for the stack, 5 eDVDs, 1 Ecstasy and 25–30 points for a refill.</li>
    </ul>

    <h3>How to do it (Hank's Premium Option #1)</h3>
    <ol>
      <li><b>Stack energy with Xanax only.</b> Natural regen stops at your bar max (100 E, or 150 E with donator status), so once you're over it regen adds nothing. Train down to 0 E, then take a Xanax each time the drug cooldown ends and don't train any of it. Booster energy is capped at 1,000. <span id="gStack"></span> With a 6–8 hour cooldown on each Xanax, including the last one you wait out before the Ecstasy, 4 Xanax take about 24–32 hours (Baldr puts it at about 28 hours on average).</li>
      <li><b>Let the drug cooldown run out.</b> You can't take Ecstasy while another drug's cooldown is running, and a jump without Ecstasy loses about half its value.</li>
      <li><b>Right after a Happy reset</b>, with at least 5 minutes before the next one, use your eDVDs (5 is usual, as many as booster cooldown allows).</li>
      <li><b>Take Ecstasy</b> to double your Happy. It's capped at 99,999.</li>
      <li><b>Train the whole stack in one go</b>, in the gym for the stat you're jumping, before the next reset.</li>
      <li><b>Refill with points</b> (a full bar: 100 E, or 150 E with donator) and train that too while Happy is still high.</li>
    </ol>
    <p class="hint">Risks: each Xanax and the Ecstasy can overdose. Hank puts the whole jump at roughly a 12% OD risk. An Ecstasy OD wipes out the jump and the items. Each OD also lowers how many drugs you can take before you're kicked out of an education course; a trip to Switzerland (rehab) restores it. Some factions sell happy jump insurance.</p>

    <h3>When happy jumping stops being worth it</h3>
    <table>
      <tr><th>Stat being trained</th><th>What the guides say</th></tr>
      <tr><td>Under 150k</td><td>Prime jump range. Each jump can save weeks or months of normal training.</td></tr>
      <tr><td>150k–200k</td><td>Baldr's cut-off: stop jumping here.</td></tr>
      <tr><td>300k–350k</td><td>Baldr's cut-off if you work at a 10★ Adult Novelties (eDVDs give double Happy).</td></tr>
      <tr><td>300k+</td><td>A full 99k jump saves only about 1–2 days of normal training.</td></tr>
      <tr><td>~400k</td><td>Vladar: stop heavy premium training (FHCs). Save the money for stat enhancers instead.</td></tr>
    </table>
    <p>The thresholds are <b>per stat</b>, not total stats. Two things work against jumps as you grow. First, your stat starts to dominate the gains formula, so Happy adds less in proportion. Second, while you stack you sit above your max energy for more than a day, so you lose a day's natural regen. Once the extra gain from a jump is worth less than a couple of days of normal training, the guides say to switch to steady daily training.</p>

    <h3>Cheaper jumps</h3>
    <ul>
      <li><b>Choco jump:</b> candy (lollipops or bonbons, about 48 of them) plus Ecstasy instead of eDVDs. It's much cheaper but gives much less Happy than an eDVD jump.</li>
      <li><b>Console jump:</b> needs a 5★+ Game Shop or Toy Shop job. Roughly $3.3m against around $20m for an eDVD jump, and good until about 220k in one stat.</li>
    </ul>

    <h3>After you stop jumping</h3>
    <ul>
      <li>The standard routine is <b>3 Xanax and 1 points refill a day</b>, trained at your normal max Happy, logging in about 3 times a day.</li>
      <li>Train straight after a Happy reset, and never let energy sit at full: idle regen is lost for good.</li>
      <li>Hank's premium options over basic training: energy cans add about 14–19% (Munster to Tourine Elite), and FHCs about 28–29%. Both use booster cooldown.</li>
      <li>Perks multiply, they don't add: 2% + 10% + 2% + 30% comes to about +48.7%, not +44%.</li>
      <li>Gains per energy stop growing once the stat passes 50m.</li>
    </ul>

    <h3>Stat ratios for the specialist gyms</h3>
    <p>Specialist gyms check your ratios all the time. A single-stat gym (8.0 dots) needs that stat 25% above your second-highest stat. A two-stat gym (7.5 dots) needs that pair's total 25% above the other pair. Train the wrong stat and you keep the membership but lose access until you rebalance. Ratios start to matter once you're working toward Cha Cha's and George's. Before that, train balanced.</p>
    <table>
      <tr><th>Hank's (1.25 : 1 : 1 : 0)</th><th>Share</th><th>Gym</th><th>Dots</th></tr>
      <tr><td>Defense (primary)</td><td>34.7%</td><td>Mr. Isoyamas</td><td>8.0</td></tr>
      <tr><td>Strength</td><td>27.8%</td><td>Frontline Fitness</td><td>7.5</td></tr>
      <tr><td>Speed</td><td>27.8%</td><td>Frontline Fitness</td><td>7.5</td></tr>
      <tr><td>Dexterity (dumped)</td><td>9.7%</td><td>George's</td><td>7.3</td></tr>
    </table>
    <p class="hint">Most gain per energy, but one stat stays under 10% of your total for good. Hank prefers Dexterity as the primary (The Elites), which makes Defense the dumped stat. With a Def or Dex primary, Hank says to join a 10★ Ladies or Gents Strip Club (+10% Def or Dex gains); otherwise a 10★ Fitness Center (+3% all).</p>
    <table style="margin-top:10px">
      <tr><th>Baldr's (1.25 : 1 : 0.75 : 0.75)</th><th>Share</th><th>Gym</th><th>Dots</th></tr>
      <tr><td>Strength (primary)</td><td>30.9%</td><td>Gym 3000</td><td>8.0</td></tr>
      <tr><td>Speed</td><td>24.7%</td><td>Frontline Fitness</td><td>7.5</td></tr>
      <tr><td>Defense</td><td>22.2%</td><td>George's</td><td>7.3</td></tr>
      <tr><td>Dexterity</td><td>22.2%</td><td>George's</td><td>7.3</td></tr>
    </table>
    <p class="hint">Two stats in specialist gyms and no weak stat, so slightly fewer total gains than Hank's. Baldr recommends it for most players, with Dexterity or Defense as the high stat. The high stat only has a minimum: you can go as far above it as you like.</p>

    <p class="hint" style="margin-top:14px">Sources: Hank's Training Guide parts 1 and 2 (MrAshKill94 [1850991], Torn Stats); Baldr [1847600] on happy jumps and Baldr's Ratio; Vladar [1996140], Training Gains Explained. Community guidance, not official Torn figures. Prices and OD rates change.</p>
  </section>
  <section data-tab="se" class="guide">
    <h2>Stat enhancers <small>when they're worth buying</small></h2>

    <div class="callout" id="seCheck">Your stat enhancer check appears here once the calculator has run.</div>
    <div class="grid" style="margin-top:10px">
      <input type="text" id="cSe" value="450m" hidden>
    </div>
    <p class="hint">The price is the cheapest item market listing for the enhancer that matches the stat you've picked on the Stat &amp; gym tab ($450m from Nikeh Sports until prices load).</p>

    <h3>What they are</h3>
    <p>Stat enhancers (SEs) are single-use items that permanently add <b>1% to one battle stat</b>:</p>
    <table>
      <tr><th>Item</th><th>Stat</th></tr>
      <tr><td>Dumbbells</td><td>Strength</td></tr>
      <tr><td>Skateboard</td><td>Speed</td></tr>
      <tr><td>Boxing Gloves</td><td>Defense</td></tr>
      <tr><td>Parachute</td><td>Dexterity</td></tr>
    </table>
    <p>Each one adds <b>6 hours of booster cooldown</b>, the same cooldown that energy cans and FHCs use. Nikeh Sports sells them for $450m, and they also turn up as city finds; the item market is often a little cheaper. The gain from one item is capped at 5 trillion.</p>

    <h3>When they become cost effective</h3>
    <p>An SE always gives 1% of the stat, so the higher the stat, the more you get for the same price. Training works the other way round: past 50m your gains per energy stop growing. So there's a crossover point where an SE gives you more stat per dollar than buying more Xanax, refills, cans or FHCs. The check at the top works this out from your own numbers:</p>
    <ul>
      <li><b>SE cost per 1m stat</b> = SE price ÷ (1% of your stat).</li>
      <li><b>Paid training cost per 1m stat</b> = what you spend on Xanax, refills, cans and FHCs each day ÷ the stat that paid energy gives you. Free natural regen is left out, because an SE doesn't replace that.</li>
      <li>Once the SE figure is lower, SEs are the cheaper stats. The break-even stat is where the two are equal.</li>
    </ul>
    <p>As a rough guide from the training guides: Vladar says to stop heavy FHC training at around 400k per stat and save that money for SEs instead. Hank's guide compares one SE (valued at $450m) against FHC training to find the point where SEs win.</p>

    <h3>Using them well</h3>
    <ul>
      <li><b>Mind the booster cooldown.</b> Each SE uses 6 hours, so it pushes out cans and FHCs for that time. Booster cooldown wears off at 1 hour per hour, so 4 SEs a day uses all 24 hours, with nothing left for cans or FHCs.</li>
      <li><b>They change your stat ratio.</b> SEs raise the stat directly, so they count towards the 25% rules for the specialist gyms. Use them on your high stat (Hank's or Baldr's), or on a stat that has room. Pushing a low stat up can lock you out of a specialist gym until you rebalance.</li>
      <li><b>Bigger stat, bigger gain.</b> Because it's 1% of the stat, the same SE gives more later. If SEs aren't cheaper than your training yet, keep training and come back to them.</li>
      <li><b>Prices move.</b> Market prices change a lot, so check the live price before you buy in bulk.</li>
    </ul>

    <p class="hint" style="margin-top:14px">Sources: Torn Wiki (Battle Stats, Boxing Gloves, Parachute, Dumbbells); Hank's Training Guide part 2; Vladar [1996140], Training Gains Explained. The break-even check uses this calculator's gains formula and your own prices.</p>
  </section>
</div>
</main>

<footer>
  Formula: gain = (S′·round(1 + 0.07·round(ln(1 + H/250))) + 8·H<sup>1.05</sup> + (1 − (H/99,999)²)·A + B) ÷ 200,000 × dots × energy × perks, where S′ = stat capped at 50m and H = Happy capped at 99,999. Constants (A, B): Str 1600/1700 · Spd 1600/2000 · Def 2100/−600 · Dex 1800/1500. Results are expected values. Real trains vary.
  <div class="lic">Author: _BraD_ [1632938] · Copyright © 2026. All rights reserved. Personal use only. Copying, modifying or redistributing this script is not permitted.</div>
</footer>
</div>
</div>`;

const panel=root.getElementById("tgcPanel");
const OPEN_KEY="torn-gym-calc-open";
try{ if(localStorage.getItem(OPEN_KEY)==="1") panel.classList.add("open"); }catch(e){}
root.getElementById("tgcToggle").addEventListener("click",()=>{
  panel.classList.toggle("open");
  try{ localStorage.setItem(OPEN_KEY,panel.classList.contains("open")?"1":"0"); }catch(e){}
});

/* ---------- Tabs ---------- */
const TAB_KEY="torn-gym-calc-tab";
const TABS=[["proj","Projection"],["calc","Calculator"],["jump","Happy jump"],["ebreak","Energy breakdown"],
  ["stat","Stat & gym"],["happy","Happy"],["perks","Perks"],["energy","Energy"],["prices","Prices"],["guide","Training guide"],["se","Stat enhancers"]];
const tabBar=root.getElementById("tabBar");
function showTab(t){
  root.querySelectorAll("section[data-tab]").forEach(s=>{ s.hidden=s.dataset.tab!==t; });
  tabBar.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));
  root.getElementById("tgcGear").classList.toggle("on",t==="api");
  if(t!=="api") lastTab=t;
  try{ localStorage.setItem(TAB_KEY,t); }catch(e){}
}
let lastTab="proj";
// Settings button on the top bar: opens the panel on Settings; press again to go back to your last tab
root.getElementById("tgcGear").addEventListener("click",()=>{
  const isOpen=panel.classList.contains("open"), onSettings=!root.querySelector('section[data-tab="api"]').hidden;
  if(isOpen&&onSettings){ showTab(lastTab); return; }
  panel.classList.add("open"); try{ localStorage.setItem(OPEN_KEY,"1"); }catch(e){}
  showTab("api");
});
TABS.forEach(([id,label])=>{
  const b=document.createElement("button"); b.type="button"; b.dataset.tab=id; b.textContent=label;
  b.addEventListener("click",()=>showTab(id)); tabBar.appendChild(b);
});

const CONST={str:[1600,1700],spd:[1600,2000],def:[2100,-600],dex:[1800,1500]};
// dots: [str,spd,def,dex], energy per train
let GYMS=[
  {n:"Custom",d:null,e:null},
  {n:"George's",d:[7.3,7.3,7.3,7.3],e:10},
  {n:"Balboas Gym",d:[0,0,7.5,7.5],e:25},
  {n:"Frontline Fitness",d:[7.5,7.5,0,0],e:25},
  {n:"Gym 3000",d:[8.0,0,0,0],e:50},
  {n:"Mr. Isoyamas",d:[0,0,8.0,0],e:50},
  {n:"Total Rebound",d:[0,8.0,0,0],e:50},
  {n:"Elites",d:[0,0,0,8.0],e:50},
  {n:"Sports Science Lab",d:[9.0,9.0,9.0,9.0],e:25}
];
const SI={str:0,spd:1,def:2,dex:3};
const $=id=>root.getElementById(id);
const gymSel=$("gym");
GYMS.forEach((g,i)=>{const o=document.createElement("option");o.value=i;o.textContent=g.n;gymSel.appendChild(o);});
gymSel.value="1";

function num(v){
  if(typeof v!=="string") v=String(v);
  v=v.trim().toLowerCase().replace(/[,\s$]/g,"");
  if(!v) return 0;
  const m=v.match(/^(-?[\d.]+)([kmbt]?)$/);
  if(!m) return parseFloat(v)||0;
  const mult={"":1,k:1e3,m:1e6,b:1e9,t:1e12}[m[2]];
  return (parseFloat(m[1])||0)*mult;
}
const val=id=>num($(id).value);
const on=id=>$(id).checked;
function fmt(n,d){ if(!isFinite(n)) return "–"; const a=Math.abs(n);
  if(d===undefined){ if(a>=1e9) return (n/1e9).toFixed(2)+"b"; if(a>=1e6) return (n/1e6).toFixed(2)+"m"; if(a>=1e4) return (n/1e3).toFixed(1)+"k"; return Math.round(n).toLocaleString("en-GB"); }
  return n.toLocaleString("en-GB",{maximumFractionDigits:d});
}
function money(n){ if(!n) return "$0"; return "$"+fmt(n); }
const r4=x=>Math.round(x*1e4)/1e4;

function gainTrain(S,H,G,E,perk,stat){
  const Sc=Math.min(S,5e7), Hc=Math.max(0,Math.min(H,99999));
  const [A,B]=CONST[stat];
  const hf=r4(1+0.07*r4(Math.log(1+Hc/250)));
  const base=Sc*hf+8*Math.pow(Hc,1.05)+(1-Math.pow(Hc/99999,2))*A+B;
  return Math.max(0,base/200000*G*E*perk);
}
function session(S,H,energy,G,Et,perk,stat){
  const trains=Math.floor(energy/Et); let gain=0;
  for(let i=0;i<trains;i++){ const g=gainTrain(S,H,G,Et,perk,stat); gain+=g; S+=g; H=Math.max(0,H-0.5*Et); }
  return {gain,S,H,trains,left:energy-trains*Et};
}

function read(){
  const stat=$("stat").value;
  const jobSel=$("pJob").value;
  const job=jobSel==="custom"?val("pJobCustom"):num(jobSel);
  const perksList=[
    ["Steadfast",val("pSteadfast")],["Education (all)",val("pEduAll")],["Education (stat)",val("pEduStat")],
    ["Job",job],["Book",num($("pBook").value)],["Other",val("pOther")],
    ["Sports Sneakers",(on("sneakers")&&stat==="spd")?5:0]
  ];
  let perk;
  if($("combine").value==="add") perk=1+perksList.reduce((a,p)=>a+p[1],0)/100;
  else perk=perksList.reduce((a,p)=>a*(1+p[1]/100),1);
  const don=on("donator"); const bar=don?150:100;
  const regen=(don?720:480)*Math.min(100,Math.max(0,val("regenPct")))/100;
  const canEach=val("canE")*(1+val("canBoost")/100);
  const E={
    regen, xan:val("xan")*250, refill:val("refill")*bar, fhc:val("fhc")*bar,
    cans:val("cans")*canEach, mcs:val("mcs")/7, other:val("otherE")
  };
  const eDay=Object.values(E).reduce((a,b)=>a+b,0);
  let jumpH=val("hBase")+val("candyN")*val("candyV")+val("edvdN")*val("edvdV")*(on("adultNov")?2:1)+num($("evl").value);
  if(on("ecstasy")) jumpH*=2;
  const jXan=Math.max(0,Math.round(val("jXan4"))), jStack=Math.min(1000,jXan*250); // stacking starts from 0 E
  const jAuto=jStack+(on("jRefill")?bar:0);
  const jumpE=$("jumpE2").value.trim()===""?jAuto:val("jumpE2");
  jumpH=Math.min(jumpH,99999);
  const costDay=val("xan")*val("cXan")+val("refill")*val("cRefill")+val("fhc")*val("cFhc")+val("cans")*val("cCan");
  const jumpCost=val("candyN")*val("cCandy")+val("edvdN")*val("cEdvd")+(on("ecstasy")?val("cEcs"):0);
  return {stat,cur:val("cur"),target:val("target"),G:val("dots"),Et:Math.max(1,val("eTrain")),
    hR:Math.min(99999,$("hRoutineV2").value.trim()===""?val("hBase"):val("hRoutineV2")),perk,perksList,bar,E,eDay,sessions:Math.max(1,Math.round(val("sessions"))),
    canEach,jumpH,jumpE,jXan,jStack,jAuto,jRefill:on("jRefill"),costDay,jumpCost,boosterH:val("cans")*val("cdCan")+val("fhc")*val("cdFhc"),xanN:val("xan")};
}

function project(p,extra){
  const q=Object.assign({},p,extra||{});
  let S=q.cur, carry=0, day=0; const pts=[[0,S]]; const MAX=3650;
  if(q.G<=0||q.eDay<=0) return {days:Infinity,pts};
  if(S>=q.target) return {days:0,pts};
  while(day<MAX){
    day++;
    let energy=q.eDay+carry; const per=energy/q.sessions; carry=0;
    for(let s=0;s<q.sessions;s++){
      const r=session(S,q.hR,per+carry,q.G,q.Et,q.perk,q.stat); S=r.S; carry=r.left;
      if(S>=q.target) break;
    }
    if(day%Math.max(1,Math.ceil(MAX/300))===0||S>=q.target) pts.push([day,S]);
    if(S>=q.target) return {days:day,pts};
  }
  return {days:Infinity,pts};
}

function dur(d){
  if(!isFinite(d)) return "10+ years";
  if(d===0) return "Already there";
  if(d<60) return d+" days";
  const m=d/30.44; if(m<24) return d+" days (~"+m.toFixed(1)+" months)";
  return d+" days (~"+(d/365.25).toFixed(1)+" years)";
}

function drawChart(pts,target,days){
  const svg=$("chart"); const W=600,H=220,pl=62,pr=10,pt=10,pb=24;
  if(pts.length<2){svg.innerHTML="";return;}
  const xMax=pts[pts.length-1][0]||1; const yMin=pts[0][1]; const yMax=Math.max(target,pts[pts.length-1][1]);
  const x=d=>pl+(W-pl-pr)*d/xMax, y=v=>pt+(H-pt-pb)*(1-(v-yMin)/((yMax-yMin)||1));
  let g="";
  for(let i=0;i<=4;i++){const v=yMin+(yMax-yMin)*i/4; g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="#333842" stroke-width="1"/><text x="${pl-6}" y="${y(v)+4}" fill="#9aa1ab" font-size="10" text-anchor="end">${fmt(v)}</text>`;}
  for(let i=0;i<=4;i++){const d=xMax*i/4; g+=`<text x="${x(d)}" y="${H-6}" fill="#9aa1ab" font-size="10" text-anchor="middle">day ${Math.round(d)}</text>`;}
  g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(target)}" y2="${y(target)}" stroke="#e0a84a" stroke-dasharray="4 4"/>`;
  g+=`<polyline fill="none" stroke="#7cc36e" stroke-width="2.5" points="${pts.map(p=>x(p[0]).toFixed(1)+","+y(p[1]).toFixed(1)).join(" ")}"/>`;
  svg.innerHTML=g;
  $("chartNote").textContent=isFinite(days)?"Green: projected stat. Dashed: target.":"Projection stops at 10 years. The target isn't reached in that time.";
}

function calc(){
  $("hRoutineV2").placeholder=String(val("hBase"))+" (max Happy)";
  if(val("cPoint")>0) $("cRefill").value=String(Math.round(val("cPoint")*val("ptsRefill")));
  const p=read();
  // calculator: each item vs not using it
  const cur={xan:val("xan"),refill:val("refill"),fhc:val("fhc"),cans:val("cans")};
  const unit={xan:250,refill:p.bar,fhc:p.bar,cans:p.canEach};
  const tot=k=>{ const el=$("wt_"+k); el.placeholder=String(cur[k]); return el.value.trim()===""?cur[k]:Math.max(0,num(el.value)); };
  const curPerkPct=Math.round((p.perk-1)*10000)/100;
  const w={xan:tot("xan"),refill:tot("refill"),fhc:tot("fhc"),cans:tot("cans"),perkPct:curPerkPct,dots:p.G,happy:p.hR};
  { const pe=$("wc_perkT"), de=$("wc_dots"), he=$("wc_happy");
    pe.placeholder=String(curPerkPct); de.placeholder=String(p.G); he.placeholder=String(Math.round(p.hR));
    if(pe.value.trim()!=="") w.perkPct=num(pe.value);
    if(de.value.trim()!==""&&num(de.value)>0) w.dots=num(de.value);
    if(he.value.trim()!==""&&num(he.value)>0) w.happy=Math.min(99999,num(he.value)); }
  const eWith=k=>p.eDay+(w[k]-cur[k])*unit[k], eNone=k=>p.eDay-cur[k]*unit[k];
  const perkW=1+w.perkPct/100;
  const allKeys=["xan","refill","fhc","cans"];
  const costDiff=(w.xan-cur.xan)*val("cXan")+(w.refill-cur.refill)*val("cRefill")+(w.fhc-cur.fhc)*val("cFhc")+(w.cans-cur.cans)*val("cCan");
  // projection uses the current setup plus anything typed on the Calculator tab
  const allWith={eDay:Math.max(0,p.eDay+allKeys.reduce((a,k)=>a+(w[k]-cur[k])*unit[k],0)),perk:perkW,G:w.dots,hR:w.happy};
  const changes=[];
  [["xan","Xanax/day"],["refill","Refills/day"],["fhc","FHCs/day"],["cans","Cans/day"]].forEach(([k,n])=>{ if(w[k]!==cur[k]) changes.push(n+" "+fmt(cur[k],2)+" → "+fmt(w[k],2)); });
  if(w.perkPct!==curPerkPct) changes.push("Perks "+curPerkPct+"% → "+w.perkPct+"%");
  if(w.dots!==p.G) changes.push("Gym dots "+p.G+" → "+w.dots);
  if(w.happy!==p.hR) changes.push("Training Happy "+fmt(p.hR,0)+" → "+fmt(w.happy,0));
  const q=changes.length?Object.assign({},p,allWith):p;
  const costQ=p.costDay+costDiff;
  // perks line
  const used=p.perksList.filter(x=>x[1]).map(x=>x[0]+" +"+x[1]+"%");
  $("perkLine").textContent="Total perk multiplier: ×"+p.perk.toFixed(4)+(used.length?" ("+used.join(", ")+")":" (none set)");
  // gym warning
  const msgs=[];
  if(p.G<=0) msgs.push('<p class="bad">This gym gives 0 dots for the selected stat.</p>');
  if(p.boosterH>24) msgs.push(`<p class="bad">Boosters use ${fmt(p.boosterH,1)} h of cooldown a day, more than the 24 h that wears off. That rate isn't sustainable.</p>`);
  else if(p.boosterH>0) msgs.push(`<p class="good">Boosters use ${fmt(p.boosterH,1)} of 24 h cooldown per day.</p>`);
  if(p.xanN>3) msgs.push('<p class="warn">More than 3 Xanax a day is hard to sustain with drug cooldowns and raises overdose risk.</p>');
  $("energyMsgs").innerHTML=msgs.join("");

  const perE=gainTrain(q.cur,q.hR,q.G,q.Et,q.perk,q.stat)/q.Et;
  $("kPerE").textContent=fmt(perE,1);
  $("kPerEs").textContent=p.cur>=5e7?"Stat above 50m: gains per energy no longer change":"Rises as your stat grows, until 50m";
  // day 1 gains: g1 = current setup (energy table, jump, costs), g1q = projection incl. Calculator changes
  const day1=o=>{ let S=o.cur,carry=0,g=0,tr=0; const per=o.eDay/o.sessions;
    for(let s=0;s<o.sessions;s++){const r=session(S,o.hR,per+carry,o.G,o.Et,o.perk,o.stat); g+=r.gain;S=r.S;carry=r.left;tr+=r.trains;}
    return {g,tr}; };
  const d1=day1(p), d1q=q===p?d1:day1(q), g1=d1.g, g1q=d1q.g;
  $("kPerDay").textContent=fmt(g1q);
  $("kPerDays").textContent=fmt(g1q*7)+" per week";
  $("kEDay").textContent=fmt(q.eDay,0);
  $("kTrains").textContent=d1q.tr+" trains in "+q.sessions+" session"+(q.sessions>1?"s":"");
  const pr=project(q), pr0=q===p?pr:project(p);
  $("kTime").textContent=dur(pr.days);
  $("barSub").textContent=" · "+fmt(p.cur)+" → "+fmt(p.target)+": "+(isFinite(pr.days)?(pr.days===0?"done":pr.days+" days"):"10+ yrs")+(changes.length?" (with Calculator changes)":"");
  $("tabSummary").innerHTML="Time to target: <b>"+dur(pr.days)+"</b> · Gain per day: <b>"+fmt(g1q)+"</b> · Energy per day: <b>"+fmt(q.eDay,0)+"</b>"+(changes.length?' · <span class="warn">includes Calculator changes</span>':"");
  if(isFinite(pr.days)&&pr.days>0){const d=new Date();d.setDate(d.getDate()+pr.days);
    $("kEta").textContent="Target reached around "+d.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})+" · "+fmt(p.target-p.cur)+" to gain";}
  else $("kEta").textContent="";
  $("kCost").textContent=money(costQ);
  $("kCostTot").textContent=costQ&&isFinite(pr.days)?money(costQ*pr.days)+" to target · "+money(costQ/(g1q/1e6))+" per 1m stat":"Enter prices to see costs";
  drawChart(pr.pts,p.target,pr.days);
  $("projNote").className="hint"+(changes.length?" warn":"");
  $("projNote").innerHTML=changes.length
    ?"Includes your Calculator tab changes: "+changes.map(x=>escapeHtml(x)).join(" · ")+". With your current setup it's "+dur(pr0.days)+". Clear the Calculator boxes to go back."
    :"Using your current setup. Anything you type on the Calculator tab is added here.";
  {
    const items=[["Xanax",w.xan,val("cXan")],["Points refills",w.refill,val("cRefill")],["FHCs",w.fhc,val("cFhc")],["Energy cans",w.cans,val("cCan")]];
    const jump=[["Candy",val("candyN"),val("cCandy")],["eDVDs",val("edvdN"),val("cEdvd")],["Ecstasy",on("ecstasy")?1:0,val("cEcs")]];
    const row=(n,q,c)=>`<tr><td>${n}</td><td>${fmt(q,2)}</td><td>${money(c)}</td><td>${money(q*c)}</td></tr>`;
    const daily=items.reduce((a,i)=>a+i[1]*i[2],0), jumpT=jump.reduce((a,i)=>a+i[1]*i[2],0);
    let h="<tr><th>Daily items</th><th>Per day</th><th>Price</th><th>Cost/day</th></tr>"+items.filter(i=>i[1]>0).map(i=>row(...i)).join("");
    h+=`<tr class="total"><td>Total per day</td><td></td><td></td><td>${money(daily)}</td></tr>`;
    h+=`<tr><td>Total per week</td><td></td><td></td><td>${money(daily*7)}</td></tr>`;
    h+=`<tr><td>Total per 30 days</td><td></td><td></td><td>${money(daily*30)}</td></tr>`;
    h+=`<tr class="total"><td>Total to target${isFinite(pr.days)?" ("+pr.days+" days)":""}</td><td></td><td></td><td>${isFinite(pr.days)?money(daily*pr.days):"–"}</td></tr>`;
    if(g1q>0&&daily>0) h+=`<tr><td>Cost per 1m stat</td><td></td><td></td><td>${money(daily/(g1q/1e6))}</td></tr>`;
    if(changes.length) h+=`<tr><td colspan="4" class="warn" style="text-align:left">Includes your Calculator tab changes.</td></tr>`;
    if(jumpT>0) h+=`<tr><th>Happy jump items</th><th>Qty</th><th>Price</th><th>Cost</th></tr>`+jump.filter(i=>i[1]>0).map(i=>row(...i)).join("")+`<tr class="total"><td>Total per jump</td><td></td><td></td><td>${money(jumpT)}</td></tr>`;
    $("costTable").innerHTML=h;
  }

  // energy table
  // energy table: current setup plus Calculator tab changes
  const Eq=Object.assign({},p.E,{xan:w.xan*250,refill:w.refill*p.bar,fhc:w.fhc*p.bar,cans:w.cans*p.canEach});
  const eDayQ=q.eDay;
  const rows=[["Natural regen",Eq.regen],["Xanax",Eq.xan],["Points refills",Eq.refill],["FHCs",Eq.fhc],["Energy cans",Eq.cans],["Mc Smoogle (weekly ÷ 7)",Eq.mcs],["Other",Eq.other]];
  const share=e=>eDayQ?(100*e/eDayQ).toFixed(0)+"%":"–";
  $("eTable").innerHTML="<tr><th>Source</th><th>Energy</th><th>Share</th><th>Gains/day</th></tr>"+
    rows.filter(r=>r[1]>0).map(r=>`<tr><td>${r[0]}</td><td>${fmt(r[1],0)}</td><td>${share(r[1])}</td><td>${fmt(g1q*r[1]/(eDayQ||1))}</td></tr>`).join("")+
    `<tr class="total"><td>Total</td><td>${fmt(eDayQ,0)}</td><td>100%</td><td>${fmt(g1q)}</td></tr>`;
  $("eNote").className="hint"+(changes.length?" warn":"");
  $("eNote").textContent=changes.length?"Includes your Calculator tab changes: "+changes.join(" · ")+".":"";

  // jump
  const jr=session(p.cur,p.jumpH,p.jumpE,p.G,p.Et,p.perk,p.stat);
  const nr=session(p.cur,p.hR,p.jumpE,p.G,p.Et,p.perk,p.stat);
  const extra=jr.gain-nr.gain;
  // natural regen lost while sitting over the bar max for the stack (~7 h per Xanax cooldown)
  const stackHrs=p.jXan*7, lostE=stackHrs*p.E.regen/24;
  const lostGain=lostE*(p.jumpE>0?nr.gain/p.jumpE:0);
  const netExtra=extra-lostGain;
  { // stack line on the jump tab and in the guide
    const seq=[0]; let e=0; for(let i=0;i<p.jXan;i++){ e=Math.min(1000,e+250); seq.push(e); }
    const waste=p.jXan*250-p.jStack;
    $("jumpE2").placeholder=fmt(p.jAuto,0)+" (auto)";
    $("jStack").textContent="Stack: "+seq.map(x=>fmt(x,0)).join(" → ")+" E"+
      (waste>0?" (the last Xanax wastes "+fmt(waste,0)+" E over the 1,000 cap)":"")+
      (p.jRefill?" + "+p.bar+" E refill = "+fmt(p.jAuto,0)+" E trained":" = "+fmt(p.jAuto,0)+" E trained")+
      (p.jumpE!==p.jAuto?". Override in use: "+fmt(p.jumpE,0)+" E.":".");
    $("gStack").textContent="Starting from 0 E: 0 → 250 → 500 → 750 → 1,000 E with 4 Xanax, then the refill adds "+p.bar+" E"+(p.bar>=150?" (donator)":"")+", so you train "+fmt(1000+p.bar,0)+" E.";
  }
  { // training guide: live happy jump check
    const statName={str:"Strength",spd:"Speed",def:"Defense",dex:"Dexterity"}[p.stat];
    const daysEq=g1>0?netExtra/g1:0;
    let verdict, cls;
    if(p.cur<150000){ verdict="You're well inside happy jump range."; cls=""; }
    else if(p.cur<200000){ verdict="You're at Baldr's cut-off (150k–200k per stat). Jumps are close to the end of their value."; cls="warn"; }
    else if(p.cur<350000){ verdict="You're past Baldr's normal cut-off. Jumps are only worth it at a 10★ Adult Novelties (300k–350k)."; cls="warn"; }
    else { verdict="You're past where the guides say to stop jumping. Steady daily training is the better use of your money."; cls="bad"; }
    const g=$("gJump"); g.className="callout"+(cls?" "+cls:"");
    g.innerHTML=`<b>Your ${statName}: ${fmt(p.cur)}.</b> ${verdict}<br>`+
      (extra>0?`A ${fmt(p.jumpE,0)} E jump at ${fmt(p.jumpH,0)} Happy (${p.bar>=150?"donator":"non-donator"}) adds about <b>${fmt(netExtra)}</b> over training it at your normal Happy, after the ${fmt(lostE,0)} E of natural regen you lose while stacking. That's <b>${daysEq.toFixed(1)} days</b> of normal training`+(p.jumpCost>0?` for ${money(p.jumpCost)} in jump items`:"")+`.`
        :`Set up your jump on the Happy and Happy jump tabs to see what it would add.`);
  }
  $("jumpTable").innerHTML=`<tr><th></th><th>Jump</th><th>Normal</th></tr>
   <tr><td>Starting Happy</td><td>${fmt(p.jumpH,0)}</td><td>${fmt(p.hR,0)}</td></tr>
   <tr><td>Trains</td><td>${jr.trains}</td><td>${nr.trains}</td></tr>
   <tr><td>Gain</td><td>${fmt(jr.gain)}</td><td>${fmt(nr.gain)}</td></tr>
   <tr><td>Extra from jump</td><td>${fmt(extra)} (${nr.gain?(100*extra/nr.gain).toFixed(1):0}%)</td><td></td></tr>
   <tr><td>Regen lost while stacking (~${stackHrs} h)</td><td>−${fmt(lostGain)} (${fmt(lostE,0)} E)</td><td></td></tr>
   <tr class="total"><td>Net extra from jump</td><td>${fmt(netExtra)}</td><td>${g1>0?(netExtra/g1).toFixed(1)+" days of training":""}</td></tr>
   <tr><td>Jump item cost</td><td>${money(p.jumpCost)}</td><td>${p.jumpCost&&extra>0?money(p.jumpCost/(extra/1e6))+" per extra 1m":""}</td></tr>`;

  // calculator rows (inputs read at the top of calc)
  const cmp={
    xan:[{eDay:eWith("xan")},{eDay:eNone("xan")},"no Xanax"],
    refill:[{eDay:eWith("refill")},{eDay:eNone("refill")},"no refills"],
    fhc:[{eDay:eWith("fhc")},{eDay:eNone("fhc")},"no FHCs"],
    cans:[{eDay:eWith("cans")},{eDay:eNone("cans")},"no cans"],
    perk:[{perk:perkW},{perk:1},"no perks"],
    dots:[{G:w.dots},{},"current"],
    happy:[{hR:w.happy},{},"current"],
    all:[{eDay:Math.max(0,p.eDay+allKeys.reduce((a,k)=>a+(w[k]-cur[k])*unit[k],0)),perk:perkW,G:w.dots,hR:w.happy},
         {eDay:Math.max(0,p.eDay-allKeys.reduce((a,k)=>a+cur[k]*unit[k],0)),perk:1,G:w.dots,hR:w.happy},"none of them"]
  };
  const dtxt=d=>isFinite(d)?d+" days":"10+ yrs";
  Object.keys(cmp).forEach(k=>{
    const [withC,noneC,lab]=cmp[k];
    const rw=project(p,withC), rn=project(p,noneC);
    if(k==="all"){ $("wiT_all").textContent=dtxt(rw.days); $("wiT_none").textContent=dtxt(rn.days); }
    const c=$("wiS_"+k); let txt="–", cls="";
    if(isFinite(rw.days)&&isFinite(rn.days)){ const sv=rn.days-rw.days; cls=sv>0?"good":sv<0?"bad":""; txt=sv>0?sv+" days":sv===0?"–":(-sv)+" days slower"; }
    else if(isFinite(rw.days)&&!isFinite(rn.days)){ cls="good"; txt="years"; }
    c.className=cls; c.textContent=txt; c.title=(lab==="current"?"Current setup":"With "+lab)+": "+dtxt(rn.days);
  });
  const wm=[];
  const changedBoost=(w.cans!==cur.cans)||(w.fhc!==cur.fhc);
  const bH=w.cans*val("cdCan")+w.fhc*val("cdFhc");
  if(changedBoost) wm.push(bH>24?`<p class="bad">${fmt(w.cans,0)} cans + ${fmt(w.fhc,0)} FHCs would need ${fmt(bH,1)} h of booster cooldown a day, more than 24 h. Not sustainable.</p>`:`<p class="good">${fmt(w.cans,0)} cans + ${fmt(w.fhc,0)} FHCs use ${fmt(bH,1)} of 24 h booster cooldown per day.</p>`);
  if(w.xan!==cur.xan&&w.xan>3) wm.push(`<p class="warn">${fmt(w.xan,0)} Xanax a day is hard to sustain with drug cooldowns and raises overdose risk.</p>`);
  if(costDiff) wm.push(`<p>Combined change in cost: ${costDiff>0?"+":"−"}${money(Math.abs(costDiff))} per day (${money(p.costDay+costDiff)} total).</p>`);
  $("wiMsgs").innerHTML=wm.join("");
  { // stat enhancer check (current setup)
    const statName={str:"Strength",spd:"Speed",def:"Defense",dex:"Dexterity"}[p.stat];
    const seName=SE_ITEM[p.stat], sePrice=val("cSe"), seGain=p.cur*0.01;
    const paidE=p.E.xan+p.E.refill+p.E.fhc+p.E.cans;
    const statPerE=p.eDay>0?g1/p.eDay:0;
    const paidCpp=paidE>0&&statPerE>0&&p.costDay>0?(p.costDay/paidE)/statPerE*1e6:0; // $ per 1m stat from paid energy
    const seCpp=seGain>0?sePrice/(seGain/1e6):0;
    const el=$("seCheck"); let h=`<b>Your ${statName}: ${fmt(p.cur)}.</b> One ${seName} adds <b>${fmt(seGain)}</b>`+
      (g1>0?` (about ${(seGain/g1).toFixed(1)} days of your training)`:"")+(sePrice>0?` for ${money(sePrice)}, which is <b>${money(seCpp)} per 1m stat</b>.`:". Enter the price below.");
    let cls="";
    if(sePrice>0&&paidCpp>0){
      const breakEven=sePrice*100/(paidCpp/1e6);
      h+=`<br>Your paid training costs <b>${money(paidCpp)} per 1m stat</b>. `;
      if(seCpp<=paidCpp){ cls="good"; h+=`SEs are the cheaper stats for you now. They've been cheaper since ${statName} passed about <b>${fmt(breakEven)}</b>.`; }
      else { cls="warn"; h+=`Training is still cheaper. SEs win once ${statName} passes about <b>${fmt(breakEven)}</b>`+(g1>0&&isFinite(breakEven)?"":"")+`.`; }
    } else if(sePrice>0) h+=`<br>Enter your Xanax, refill, can and FHC prices (Prices tab) to compare against your training.`;
    el.className="callout"+(cls==="warn"?" warn":""); el.innerHTML=h;
  }
  save();
}

function applyGym(){
  const g=GYMS[+gymSel.value]; if(!g.d) return;
  $("dots").value=g.d[SI[$("stat").value]]; $("eTrain").value=g.e;
}

const KEY="torn-gym-calc-v1";
const ids=[...root.querySelectorAll("input,select")].map(e=>e.id).filter(id=>id&&id!=="apiKey"&&id!=="apiAuto");
const defaults={}; ids.forEach(id=>{const e=$(id); defaults[id]=e.type==="checkbox"?e.checked:e.value;});
function save(){ try{const o={}; ids.forEach(id=>{const e=$(id); o[id]=e.type==="checkbox"?e.checked:e.value;}); localStorage.setItem(KEY,JSON.stringify(o));}catch(e){} }
function load(){ try{const o=JSON.parse(localStorage.getItem(KEY)||"null"); if(!o) return; ids.forEach(id=>{if(id in o){const e=$(id); if(e.type==="checkbox") e.checked=o[id]; else e.value=o[id];}});}catch(e){} }
$("resetBtn").addEventListener("click",()=>{ids.forEach(id=>{const e=$(id); if(e.type==="checkbox") e.checked=defaults[id]; else e.value=defaults[id];}); calc();});

/* ---------- Torn API ---------- */
const KEY_STORE="torn-gym-calc-apikey", AUTO_STORE="torn-gym-calc-apiauto", GYMS_STORE="torn-gym-calc-gyms";
const PDA_KEY="###PDA-APIKEY###"; // Torn PDA replaces this with your key
const STATW={str:"strength",spd:"speed",def:"defense",dex:"dexterity"};
let apiData=null;
function getKey(){ try{ const k=localStorage.getItem(KEY_STORE); if(k) return k; }catch(e){} return PDA_KEY.includes("#")?"":PDA_KEY; }
function status(html,cls){ const el=$("apiStatus"); el.className="hint "+(cls||""); el.innerHTML=html; }
async function api(path,key){
  const url="https://api.torn.com"+path+(path.includes("?")?"&":"?")+"key="+encodeURIComponent(key)+"&comment=GymCalc";
  const r=await fetch(url,{credentials:"omit"});
  if(!r.ok) throw new Error("HTTP "+r.status);
  const j=await r.json();
  if(j&&j.error) throw new Error((j.error.error||"API error")+" (code "+j.error.code+")");
  return j;
}
function buildGyms(gyms){
  const list=[{n:"Custom",d:null,e:null,id:null}];
  Object.keys(gyms).forEach(id=>{
    const g=gyms[id]; const raw=[g.strength,g.speed,g.defense,g.dexterity].map(x=>+x||0);
    const sc=raw.some(v=>v>20)?10:1;
    list.push({n:g.name,d:raw.map(v=>v/sc),e:+g.energy||10,id:+id});
  });
  GYMS=list; gymSel.innerHTML="";
  GYMS.forEach((g,i)=>{const o=document.createElement("option");o.value=i;o.textContent=g.d?g.n+" ("+g.d.join("/")+" · "+g.e+"E)":g.n;gymSel.appendChild(o);});
}
function loadCachedGyms(){ try{ const c=JSON.parse(localStorage.getItem(GYMS_STORE)||"null"); if(c&&c.gyms) buildGyms(c.gyms); return c; }catch(e){ return null; } }
// A perk line counts as a gym-gain perk if it mentions gains plus gym or training,
// so faction wording like "+ 10% strength gym training gains" is caught as well as "+ 1% gym gains".
function isGymPerk(t){ return /gain/.test(t)&&/(gym|train)/.test(t)&&/[\d.]+\s*%/.test(t); }
function perkPct(list,w,label){
  let all=0, st=0; const found=[], raw=[];
  const arr=Array.isArray(list)?list:(list&&typeof list==="object"?Object.values(list):[]);
  arr.forEach(s=>{
    const txt=typeof s==="string"?s:(s&&(s.description||s.name||s.perk))||JSON.stringify(s);
    raw.push(txt);
    const t=String(txt).toLowerCase().replace(/defence/g,"defense");
    if(!isGymPerk(t)) return;
    const v=parseFloat(t.match(/([\d.]+)\s*%/)[1]);
    const sm=t.match(/(strength|speed|defense|dexterity)/);
    if(sm){ if(sm[1]===w){ st+=v; found.push(label+": "+txt); } } else { all+=v; found.push(label+": "+txt); }
  });
  return {all,st,found,raw};
}
const PERK_GROUPS={faction_perks:"Faction",education_perks:"Education",job_perks:"Job",company_perks:"Company",
  book_perks:"Book",enhancer_perks:"Enhancer",property_perks:"Property",merit_perks:"Merit",stock_perks:"Stock"};
function applyApi(){
  if(!apiData) return;
  const u=apiData, stat=$("stat").value, w=STATW[stat];
  const v=u[w]; if(v!=null) $("cur").value=String(Math.floor(+v));
  if(u.happy&&u.happy.maximum){ $("hBase").value=u.happy.maximum; }
  if(u.energy){ $("donator").checked=$("donatorJ").checked=(+u.energy.maximum>=150); }
  if(u.active_gym!=null){ const i=GYMS.findIndex(g=>g.id===+u.active_gym); if(i>0){ gymSel.value=String(i); applyGym(); } }
  // read every *_perks list the API returns, including any new ones
  const P={};
  Object.keys(u).filter(k=>/_perks$/.test(k)).forEach(k=>{ P[k]=perkPct(u[k],w,PERK_GROUPS[k]||k.replace(/_perks$/,"").replace(/^./,c=>c.toUpperCase())); });
  const g=k=>P[k]||{all:0,st:0,found:[],raw:[]}, tot=k=>g(k).all+g(k).st;
  const fac=g("faction_perks"), edu=g("education_perks"), enh=g("enhancer_perks");
  $("pSteadfast").value=Math.round(tot("faction_perks")*100)/100;
  $("pEduAll").value=edu.all; $("pEduStat").value=edu.st;
  $("pJob").value="custom"; $("pJobCustom").value=Math.round((tot("job_perks")+tot("company_perks"))*100)/100;
  const handled=["faction_perks","education_perks","job_perks","company_perks","book_perks","enhancer_perks"];
  let other=Object.keys(P).filter(k=>!handled.includes(k)).reduce((a,k)=>a+tot(k),0);
  const b=tot("book_perks");
  if(b===0||b===20||b===30) $("pBook").value=String(b); else { $("pBook").value="0"; other+=b; }
  const sneak=(stat==="spd"&&enh.st>=5);
  $("sneakers").checked=sneak; other+=enh.all+enh.st-(sneak?5:0);
  $("pOther").value=Math.round(other*100)/100;
  const perks=Object.values(P).flatMap(x=>x.found);
  const when=new Date(u._at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
  let facNote="";
  if(!("faction_perks" in u)) facNote=`<p class="warn">The API didn't return any faction perks. If you're in a faction with Steadfast, enter it on the Perks tab.</p>`;
  else if(!fac.found.length) facNote=fac.raw.length
    ?`<p class="warn">No faction gym perk for ${w} found. Your faction perks from the API:</p><ul>${fac.raw.map(x=>"<li>"+escapeHtml(String(x))+"</li>").join("")}</ul>`
    :`<p class="hint">No faction perks on your account (not in a faction, or no upgrades yet).</p>`;
  status(`<span class="good">Pulled at ${when}${u.name?" for "+escapeHtml(u.name):""}.</span> Stat, Happy, energy bar, gym and gym-gain perks filled in.`+
    (perks.length?`<ul>${perks.map(p=>"<li>"+escapeHtml(String(p))+"</li>").join("")}</ul>`:" No gym-gain perks found for this stat.")+facNote);
}
function escapeHtml(s){ return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
async function pull(){
  const key=($("apiKey").value||"").trim()||getKey();
  if(!key){ status('<span class="warn">Paste an API key first.</span>'); return; }
  try{ localStorage.setItem(KEY_STORE,key); }catch(e){}
  $("apiKey").value=key;
  status("Pulling your stats…");
  try{
    const u=await api("/user/?selections=battlestats,bars,perks,gym,profile",key);
    let c=null; try{ c=JSON.parse(localStorage.getItem(GYMS_STORE)||"null"); }catch(e){}
    if(!c||Date.now()-c.at>86400000){
      const g=await api("/torn/?selections=gyms",key);
      c={at:Date.now(),gyms:g.gyms||{}}; try{ localStorage.setItem(GYMS_STORE,JSON.stringify(c)); }catch(e){}
    }
    buildGyms(c.gyms);
    u._at=Date.now(); apiData=u;
    applyApi(); calc();
    seenGym=null; lastWelcome=null; lastButton=null; syncGymFromPage();   // the gym page is newer than the API
  }catch(err){ status('<span class="bad">Couldn\'t pull stats: '+escapeHtml(err.message)+'</span>'); }
}
$("apiFetch").addEventListener("click",pull);
$("apiForget").addEventListener("click",()=>{ try{ localStorage.removeItem(KEY_STORE); }catch(e){} $("apiKey").value=""; apiData=null; status("Key removed from this browser."); });
$("apiAuto").addEventListener("change",()=>{ try{ localStorage.setItem(AUTO_STORE,$("apiAuto").checked?"1":"0"); }catch(e){} });
try{ $("apiAuto").checked=localStorage.getItem(AUTO_STORE)!=="0"; }catch(e){}
$("apiKey").value=getKey();
loadCachedGyms();

/* ---------- Live item market prices (max 1 API call per minute) ---------- */
const ITEMS_STORE="torn-gym-calc-items", PRICES_STORE="torn-gym-calc-prices", LAST_CALL_STORE="torn-gym-calc-lastcall", SEL_STORE="torn-gym-calc-itemsel";
const PRICE_FIELDS=["cSe","cXan","cFhc","cCan","cCandy","cEdvd","cEcs","cPoint","cRefill"];
const SE_ITEM={str:"Dumbbells",spd:"Skateboard",def:"Boxing Gloves",dex:"Parachute"};
const PITEMS={
  xan:{field:"cXan",name:"Xanax",label:"Xanax"},
  fhc:{field:"cFhc",name:"Feathery Hotel Coupon",label:"FHC"},
  can:{field:"cCan",sel:"canType",label:"Energy can"},
  candy:{field:"cCandy",sel:"candyType",label:"Candy"},
  edvd:{field:"cEdvd",name:"Erotic DVD",label:"eDVD"},
  ecs:{field:"cEcs",name:"Ecstasy",label:"Ecstasy"},
  points:{field:"cPoint",label:"Points"},
  se:{field:"cSe",get name(){ return SE_ITEM[$("stat").value]; },label:"Stat enhancer"}
};
let itemsList=null, prices={};
function ls(k,d){ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } }
function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
prices=ls(PRICES_STORE,{});
function fillSelect(id,list){
  const el=$(id), saved=(ls(SEL_STORE,{})||{})[id];
  el.innerHTML=list.map(i=>`<option value="${i.id}">${escapeHtml(i.name)}</option>`).join("");
  if(saved&&list.some(i=>String(i.id)===String(saved))) el.value=String(saved);
}
function buildItemSelects(){
  const c=ls(ITEMS_STORE,null); if(!c||!c.list) return;
  itemsList=c.list;
  const cans=itemsList.filter(i=>/energy drink/i.test(i.type||"")||/^can of /i.test(i.name)).sort((a,b)=>a.name.localeCompare(b.name));
  const candy=itemsList.filter(i=>/candy/i.test(i.type||"")).sort((a,b)=>a.name.localeCompare(b.name));
  if(cans.length){
    fillSelect("canType",[{id:"auto30",name:"Cheapest 30E can (auto)"}].concat(cans));
    const saved=(ls(SEL_STORE,{})||{}).canType; if(!saved) $("canType").value="auto30";
    if($("canType").value==="auto30") $("canE").value=30;
  }
  if(candy.length) fillSelect("candyType",candy);
}
function itemIdFor(key){
  const d=PITEMS[key]; if(!itemsList) return null;
  if(d.sel){ const v=$(d.sel).value; if(v==="auto30") return "auto30"; return v?+v:null; }
  const it=itemsList.find(i=>i.name.toLowerCase()===d.name.toLowerCase()); return it?it.id:null;
}
function cans30(){
  if(!itemsList) return [];
  return itemsList.filter(i=>(/energy drink/i.test(i.type||"")||/^can of /i.test(i.name))).filter(i=>{
    const m=String(i.effect||"").match(/(?:energy by|\+)\s*(\d+)|(\d+)\s*energy/i); return m&&+(m[1]||m[2])===30;
  });
}
function effectNum(id,re){ const it=itemsList&&itemsList.find(i=>i.id===+id); if(!it) return null; const m=String(it.effect||"").match(re); return m?+(m[1]||m[2]):null; }
function inUse(key){
  switch(key){
    case "xan": return val("xan")>0||num($("wt_xan").value)>0;
    case "fhc": return val("fhc")>0||num($("wt_fhc").value)>0;
    case "can": return val("cans")>0||num($("wt_cans").value)>0;
    case "points": return val("refill")>0||num($("wt_refill").value)>0;
    case "candy": return val("candyN")>0;
    case "edvd": return val("edvdN")>0;
    case "ecs": return on("ecstasy");
    case "se": return true;
  }
  return false;
}
function applyPrices(){
  if(!on("liveOn")) return;
  Object.keys(PITEMS).forEach(k=>{
    const pr=prices[k]; const id=k==="points"?"points":itemIdFor(k);
    if(pr&&pr.price>0&&String(pr.id)===String(id)) $(PITEMS[k].field).value=String(pr.price);
  });
}
function ago(t){ if(!t) return "not yet"; const m=Math.round((Date.now()-t)/60000); return m<1?"just now":m<60?m+" min ago":Math.round(m/60)+" h ago"; }
function liveStatusRender(msg){
  if(!on("liveOn")){ $("liveStatus").innerHTML='<p class="hint">Live prices off. Type your own prices.</p>'; return; }
  const rows=Object.keys(PITEMS).map(k=>{
    const pr=prices[k], id=k==="points"?"points":itemIdFor(k), fresh=pr&&String(pr.id)===String(id);
    return `<li>${PITEMS[k].label}${k==="can"&&fresh&&pr.name?" ("+escapeHtml(pr.name)+")":""}${inUse(k)?"":' <span style="opacity:.6">(not in use)</span>'}: ${fresh&&pr.price?"<b>"+money(pr.price)+"</b> · "+ago(pr.at):"waiting"}</li>`;
  }).join("");
  $("liveStatus").innerHTML=(msg?`<p class="${msg.cls||"hint"}">${msg.text}</p>`:"")+`<ul class="hint" style="margin:4px 0 0;padding-left:18px">${rows}</ul>`;
}
function setReadOnly(){ const live=on("liveOn"); PRICE_FIELDS.forEach(id=>{ $(id).readOnly=live; $(id).style.opacity=live?"0.8":""; }); $("cRefill").readOnly=true; }
let liveBusy=false, liveForce=false;
const REFRESH_MS=30*60000, RETRY_MS=5*60000;
async function liveTick(){
  if(liveBusy||!on("liveOn")||document.hidden) return;
  const key=getKey(); if(!key){ liveStatusRender({text:"Add your API key in ⚙ Settings to follow live prices.",cls:"warn"}); return; }
  const last=+ls(LAST_CALL_STORE,0)||0; if(!liveForce&&Date.now()-last<REFRESH_MS) return; liveForce=false;
  liveBusy=true; lsSet(LAST_CALL_STORE,Date.now());
  const errs=[]; let calls=0;
  const cheapest=async id=>{ calls++; const j=await api("/v2/market/"+id+"/itemmarket",key); const m=j.itemmarket||j;
    const ps=(m.listings||[]).map(x=>+x.price).filter(x=>x>0); return ps.length?Math.min(...ps):0; };
  try{
    const c=ls(ITEMS_STORE,null);
    if(!c||!c.list||Date.now()-c.at>7*86400000){
      calls++;
      const j=await api("/v2/torn/items",key);
      const arr=Array.isArray(j.items)?j.items:Object.keys(j.items||{}).map(id=>Object.assign({id:+id},j.items[id]));
      const list=arr.map(i=>({id:+(i.id!=null?i.id:i.ID),name:String(i.name||""),type:String(i.type||i.sub_type||""),effect:String(i.effect||i.description||"")})).filter(i=>i.id&&i.name);
      lsSet(ITEMS_STORE,{at:Date.now(),list}); buildItemSelects();
    }
    const now=Date.now(); const jobs=[];
    jobs.push((async()=>{ calls++; const j=await api("/market/?selections=pointsmarket",key);
      const cs=Object.values(j.pointsmarket||{}).map(x=>+x.cost).filter(x=>x>0);
      if(cs.length) prices.points={id:"points",price:Math.min(...cs),at:now}; })().catch(e=>errs.push("Points: "+e.message)));
    ["xan","fhc","edvd","ecs","candy","se"].forEach(k=>{ const id=itemIdFor(k); if(!id) return;
      jobs.push(cheapest(id).then(pr=>{ if(pr) prices[k]={id,price:pr,at:now}; }).catch(e=>errs.push(PITEMS[k].label+": "+e.message))); });
    const canSel=itemIdFor("can");
    if(canSel==="auto30"){
      const list=cans30();
      if(!list.length) errs.push("Couldn't identify the 30E cans from the item list. Pick a can type instead.");
      else jobs.push(Promise.all(list.map(i=>cheapest(i.id).then(pr=>({i,pr})).catch(()=>({i,pr:0})))).then(res=>{
        const ok=res.filter(r=>r.pr>0).sort((a,b)=>a.pr-b.pr);
        if(ok.length) prices.can={id:"auto30",price:ok[0].pr,at:now,name:ok[0].i.name};
      }));
    } else if(canSel){
      jobs.push(cheapest(canSel).then(pr=>{ if(pr) prices.can={id:canSel,price:pr,at:now}; }).catch(e=>errs.push("Energy can: "+e.message)));
    }
    await Promise.all(jobs);
    lsSet(PRICES_STORE,prices); applyPrices(); calc();
    liveStatusRender(errs.length?{text:escapeHtml(errs.join(" · ")),cls:"bad"}:{text:`Prices updated just now (${calls} API calls). Next refresh in 30 minutes.`,cls:"good"});
  }catch(err){ lsSet(LAST_CALL_STORE,Date.now()-REFRESH_MS+RETRY_MS); liveStatusRender({text:"Price check failed: "+escapeHtml(err.message)+". Retrying in 5 minutes.",cls:"bad"}); }
  finally{ liveBusy=false; }
}
function onItemSelect(id){
  const sel=ls(SEL_STORE,{})||{}; sel[id]=$(id).value; lsSet(SEL_STORE,sel);
  if(id==="canType"){ if($(id).value==="auto30") $("canE").value=30; else { const e=effectNum($(id).value,/(?:energy by|\+)\s*(\d+)|(\d+)\s*energy/i); if(e) $("canE").value=e; } }
  if(id==="candyType"){ const h=effectNum($(id).value,/(\d+)\s*happ/i); if(h) $("candyV").value=h; }
  applyPrices(); calc(); liveStatusRender();
}
$("canType").addEventListener("change",()=>onItemSelect("canType"));
$("candyType").addEventListener("change",()=>onItemSelect("candyType"));
$("liveNow").addEventListener("click",()=>{ const last=+ls(LAST_CALL_STORE,0)||0; if(Date.now()-last<60000){ liveStatusRender({text:"Prices were just refreshed. Try again in a minute.",cls:"warn"}); return; } liveForce=true; liveTick(); });
$("liveOn").addEventListener("change",()=>{ setReadOnly(); applyPrices(); calc(); liveStatusRender(); });
buildItemSelects();

load();
$("liveOn").checked=true; $("ptsRefill").value="30";
$("donatorJ").checked=$("donator").checked;
{ let st=null; try{ st=localStorage.getItem(TAB_KEY); }catch(e){}
  if(st!=="api"&&!TABS.some(x=>x[0]===st)) st=getKey()?"proj":"api";
  showTab(st); }
let t;
root.addEventListener("input",ev=>{
  if(ev.target.id==="gym"||ev.target.id==="stat") applyGym();
  if(ev.target.id==="dots"||ev.target.id==="eTrain") gymSel.value="0";
  if(ev.target.id==="donator") $("donatorJ").checked=ev.target.checked;
  if(ev.target.id==="donatorJ") $("donator").checked=ev.target.checked;
  clearTimeout(t); t=setTimeout(calc,120);
});
root.addEventListener("change",ev=>{ if(ev.target.id==="gym"||ev.target.id==="stat"){applyGym(); if(ev.target.id==="stat"&&apiData) applyApi(); calc();} });
calc();
if($("apiAuto").checked&&getKey()) pull();
setReadOnly(); applyPrices(); calc(); liveStatusRender();
setInterval(liveTick,5000); setTimeout(liveTick,3000);

/* ---------- Follow the gym that's active on Torn's gym page ---------- */
// Torn shows "Welcome to <b>Gym</b>!" after you switch, and marks the active gym button.
const normGym=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]/g,"");
function tornGymSignals(){
  const gr=document.querySelector("#gymroot")||document.body;
  let welcome=null, button=null;
  for(const el of gr.querySelectorAll("p")){
    if(/welcome to/i.test(el.textContent)){ const b=el.querySelector("b,strong"); if(b&&b.textContent.trim()){ welcome=b.textContent.trim(); break; } }
  }
  const btn=gr.querySelector('button[class*="gymButton"][class*="active"]');
  if(btn){ const n=(btn.getAttribute("aria-label")||"").replace(/\.\s*Membership cost[\s\S]*$/i,"").trim(); if(n) button=n; }
  return {welcome,button};
}
// React only when one of the two signals changes to a new gym, so a training message
// replacing the welcome text never flips the dropdown back.
let seenGym=null, lastWelcome=null, lastButton=null;
function syncGymFromPage(){
  const {welcome,button}=tornGymSignals();
  let name=null;
  if(welcome&&welcome!==lastWelcome) name=welcome;
  else if(button&&button!==lastButton) name=button;
  if(welcome) lastWelcome=welcome; if(button) lastButton=button;
  if(seenGym===null&&!name) name=welcome||button;
  if(!name||name===seenGym) return;
  const first=seenGym===null; seenGym=name;
  const i=GYMS.findIndex(g=>g.d&&normGym(g.n)===normGym(name));
  if(i<1){ $("gymFollow").textContent=""; return; }
  $("gymFollow").textContent="Following your active gym on Torn: "+GYMS[i].n+".";
  if(first&&gymSel.value==="0") return;   // keep custom dots typed in before the page loaded
  if(gymSel.value===String(i)) return;
  gymSel.value=String(i); applyGym(); calc();
}
{ let gt=null; const gmo=new MutationObserver(()=>{ clearTimeout(gt); gt=setTimeout(syncGymFromPage,250); });
  gmo.observe(document.body,{childList:true,subtree:true,characterData:true});
  setTimeout(syncGymFromPage,500); }

}
// Torn PDA can inject at "start", before the page body exists: wait for it if so.
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",tgcMain,{once:true});
else tgcMain();
})();
