// The download buttons link straight to the newest installer
// (releases/latest/download/ScoTechSMS-Setup.exe), so a click downloads at once with no script and no GitHub API call.
// This script only fills in the version, size and checksum when it can: from releases.json on this site
// (written by the "Release files and info" workflow), or from the GitHub API if that file is missing.
//
// Where installers live: like ScoTech Writer, the installer is attached to a Release of a PUBLIC repository
// (the source repo, scotech-sms, is private, so its releases are not publicly downloadable).
(function () {
  var REPO = "FrancisOtieno-Hub/scotech-sms-site";
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  function show(ver, size, sha) {
    var mb = (size / 1048576).toFixed(1);
    ["dl-main", "dl-btn"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = "Download for Windows" + (ver ? " (v" + ver + ")" : "");
    });
    document.getElementById("dl-meta").textContent = "Version " + ver + " \u00b7 " + mb + " MB \u00b7 Windows 10 or 11 \u00b7 30-day free trial";
    document.getElementById("dl-info").textContent = "Version " + ver + " \u00b7 " + mb + " MB \u00b7 Windows 10 or 11, 64-bit";
    if (sha && /^[0-9a-f]{64}$/i.test(sha)) {
      document.getElementById("sha").textContent = sha.toLowerCase();
      document.getElementById("sha-line").hidden = false;
    }
  }

  function fromApi() {
    return fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (rel) {
        // The installer is named ScoTechSMS-Setup-<version>.exe
        var a = (rel.assets || []).filter(function (x) { return /Setup-\d.*\.exe$/i.test(x.name); })[0];
        if (!a) return;
        show((rel.tag_name || "").replace(/^v/, ""), a.size, a.digest && /^sha256:/.test(a.digest) ? a.digest.slice(7) : "");
      });
  }

  fetch("releases.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
    .then(function (d) {
      if (!d || !/^\d+\.\d+\.\d+$/.test(d.version) || !(d.size > 0)) return Promise.reject();
      show(d.version, d.size, d.sha256);
    })
    .catch(fromApi)
    .catch(function () {});
})();
