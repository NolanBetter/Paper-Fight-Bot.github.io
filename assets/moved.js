/* make-extension.html became a wiki page in 6.6.3. FightBot itself and old posts
   link here, some to one part of it: send each to the same part of the new page. */
(function () {
  "use strict";
  var parts = { what: "what-an-extension-can-do", install: "adding-one-to-a-server", start: "your-first-extension",
    yml: "extension-yml", tools: "fightbot-s-extension-tools", java: "the-java-you-can-use", limits: "limits",
    build: "building-the-jar", refused: "when-a-jar-is-refused", example: "the-examples" };
  var h = location.hash.slice(1);
  location.replace("wiki-making-an-extension.html" + (Object.prototype.hasOwnProperty.call(parts, h) ? "#" + parts[h] : ""));
})();
