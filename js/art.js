/* Illustrations originales en SVG, dessinées pour FromFromage. */
(function (root) {
  "use strict";

  function heroSvg(hero, size) {
    var s = size || 120;
    var body = "";
    if (hero.species === "souris") {
      body =
        '<ellipse cx="60" cy="78" rx="28" ry="24" fill="' + hero.color + '"/>' +
        '<circle cx="38" cy="42" r="16" fill="' + hero.color + '"/>' +
        '<circle cx="82" cy="42" r="16" fill="' + hero.color + '"/>' +
        '<circle cx="38" cy="42" r="8" fill="#f7d0de"/>' +
        '<circle cx="82" cy="42" r="8" fill="#f7d0de"/>' +
        '<circle cx="60" cy="62" r="22" fill="' + hero.color + '"/>' +
        '<circle cx="52" cy="60" r="3.2" fill="#3b2a32"/>' +
        '<circle cx="68" cy="60" r="3.2" fill="#3b2a32"/>' +
        '<ellipse cx="60" cy="70" rx="4" ry="3" fill="#e36b96"/>' +
        '<path d="M48 78 Q60 86 72 78" fill="none" stroke="#3b2a32" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M86 86 Q108 78 104 98" fill="none" stroke="' + hero.accent + '" stroke-width="4" stroke-linecap="round"/>';
    } else if (hero.species === "renard") {
      body =
        '<ellipse cx="60" cy="82" rx="26" ry="22" fill="' + hero.color + '"/>' +
        '<path d="M32 58 L42 22 L58 50 Z" fill="' + hero.color + '"/>' +
        '<path d="M88 58 L78 22 L62 50 Z" fill="' + hero.color + '"/>' +
        '<path d="M38 50 L44 30 L54 48 Z" fill="#f8d7b0"/>' +
        '<path d="M82 50 L76 30 L66 48 Z" fill="#f8d7b0"/>' +
        '<circle cx="60" cy="64" r="24" fill="' + hero.color + '"/>' +
        '<ellipse cx="60" cy="74" rx="12" ry="9" fill="#fff6ea"/>' +
        '<circle cx="51" cy="60" r="3.2" fill="#3b2a22"/>' +
        '<circle cx="69" cy="60" r="3.2" fill="#3b2a22"/>' +
        '<ellipse cx="60" cy="72" rx="3.5" ry="2.6" fill="#3b2a22"/>' +
        '<path d="M90 88 Q112 96 96 108" fill="' + hero.accent + '"/>';
    } else if (hero.species === "chouette") {
      body =
        '<ellipse cx="60" cy="78" rx="30" ry="28" fill="' + hero.color + '"/>' +
        '<path d="M34 48 L46 28 L54 50 Z" fill="' + hero.accent + '"/>' +
        '<path d="M86 48 L74 28 L66 50 Z" fill="' + hero.accent + '"/>' +
        '<circle cx="46" cy="62" r="14" fill="#fff8ef"/>' +
        '<circle cx="74" cy="62" r="14" fill="#fff8ef"/>' +
        '<circle cx="46" cy="62" r="6" fill="#3b3148"/>' +
        '<circle cx="74" cy="62" r="6" fill="#3b3148"/>' +
        '<circle cx="48" cy="60" r="2" fill="#fff"/>' +
        '<circle cx="76" cy="60" r="2" fill="#fff"/>' +
        '<path d="M60 70 L54 80 L66 80 Z" fill="#e0a15a"/>' +
        '<ellipse cx="40" cy="86" rx="8" ry="5" fill="' + hero.accent + '"/>' +
        '<ellipse cx="80" cy="86" rx="8" ry="5" fill="' + hero.accent + '"/>';
    } else {
      body =
        '<ellipse cx="62" cy="80" rx="30" ry="24" fill="' + hero.color + '"/>' +
        '<path d="M34 70 Q28 40 48 36 Q40 58 46 72" fill="' + hero.accent + '"/>' +
        '<path d="M50 62 Q46 34 62 30 Q56 52 60 66" fill="' + hero.accent + '"/>' +
        '<path d="M66 60 Q70 32 86 36 Q74 54 78 68" fill="' + hero.accent + '"/>' +
        '<path d="M80 66 Q92 42 100 52 Q90 64 90 76" fill="' + hero.accent + '"/>' +
        '<circle cx="48" cy="74" r="18" fill="#f3e0c8"/>' +
        '<circle cx="42" cy="72" r="3" fill="#3b2a22"/>' +
        '<circle cx="54" cy="72" r="3" fill="#3b2a22"/>' +
        '<ellipse cx="48" cy="80" rx="3.2" ry="2.4" fill="#c47a62"/>' +
        '<path d="M40 86 Q48 92 56 86" fill="none" stroke="#3b2a22" stroke-width="2" stroke-linecap="round"/>';
    }
    return (
      '<svg class="hero-art" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
      '<circle cx="60" cy="64" r="52" fill="#fff8ee"/>' +
      body +
      "</svg>"
    );
  }

  function cheeseSvg(cheese, discovered) {
    var rind = discovered ? cheese.rind : "#d9d3c7";
    var paste = discovered ? cheese.pasteColor : "#ece7de";
    var edge = discovered ? "#c9843a" : "#b7b1a6";
    var inner = "";
    if (cheese.shape === "log") {
      inner =
        '<ellipse cx="60" cy="78" rx="34" ry="12" fill="' + rind + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<rect x="26" y="42" width="68" height="36" rx="16" fill="' + rind + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<ellipse cx="60" cy="42" rx="34" ry="12" fill="' + paste + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<rect x="56" y="30" width="8" height="58" rx="3" fill="#e6d3a3"/>';
    } else if (cheese.shape === "wheel") {
      inner =
        '<ellipse cx="60" cy="78" rx="40" ry="14" fill="' + rind + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<rect x="20" y="40" width="80" height="38" fill="' + rind + '"/>' +
        '<ellipse cx="60" cy="40" rx="40" ry="14" fill="' + paste + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<path d="M60 40 L92 48 L60 54 Z" fill="#fff6df" opacity="0.8"/>';
    } else if (cheese.shape === "wedge") {
      inner =
        '<path d="M24 78 L60 28 L100 78 Z" fill="' + paste + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<path d="M24 78 L60 28 L68 36 L36 78 Z" fill="' + rind + '"/>' +
        '<circle cx="62" cy="58" r="3" fill="#5d8f86"/>' +
        '<circle cx="74" cy="66" r="2.4" fill="#5d8f86"/>' +
        '<circle cx="54" cy="68" r="2.2" fill="#5d8f86"/>';
    } else if (cheese.shape === "cone") {
      inner =
        '<path d="M38 86 L60 28 L82 86 Z" fill="' + paste + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<ellipse cx="60" cy="86" rx="24" ry="8" fill="' + rind + '"/>' +
        '<path d="M48 70 Q60 64 72 70" fill="none" stroke="#efe6d4" stroke-width="3"/>';
    } else {
      inner =
        '<ellipse cx="60" cy="74" rx="36" ry="16" fill="' + rind + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<ellipse cx="60" cy="64" rx="36" ry="16" fill="' + paste + '" stroke="' + edge + '" stroke-width="2"/>' +
        '<ellipse cx="60" cy="64" rx="22" ry="8" fill="#fffaf0" opacity="0.55"/>';
    }
    return (
      '<svg class="cheese-art" viewBox="0 0 120 110" width="108" height="100" aria-hidden="true">' +
      '<ellipse cx="60" cy="96" rx="34" ry="6" fill="#f0d7b0"/>' +
      inner +
      "</svg>"
    );
  }

  function franceMap(regions, state, data) {
    var pins = regions.map(function (region) {
      var cheese = data.cheeseByRegion(region.id);
      var done = state && state.discovered.indexOf(cheese.id) !== -1;
      var here = state && state.locationId === region.id;
      var fill = done ? "#f0b429" : "#fffdf8";
      var stroke = here ? "#e36b96" : "#c9843a";
      var label = region.mapLabel || region.name;
      var lx = region.x + (region.labelDx || 0);
      var ly = region.y + (region.labelDy || 28);
      var anchor = region.labelAnchor || "middle";
      return (
        '<g class="pin" data-region="' + region.id + '" tabindex="0" role="button" aria-label="' + region.name + '">' +
        '<circle cx="' + region.x + '" cy="' + region.y + '" r="22" fill="transparent"/>' +
        '<circle cx="' + region.x + '" cy="' + region.y + '" r="15" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>' +
        '<circle cx="' + region.x + '" cy="' + region.y + '" r="5.5" fill="' + (done ? "#fff8ee" : "#e7a23a") + '"/>' +
        '<text x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '" class="pin-label">' + label + "</text>" +
        "</g>"
      );
    }).join("");

    var heroMark = "";
    if (state) {
      var place = state.locationId === data.START.id ? data.START : data.regionById(state.locationId);
      if (place) {
        heroMark =
          '<g class="hero-mark" transform="translate(' + (place.x - 10) + " " + (place.y - 34) + ')">' +
          '<circle cx="10" cy="10" r="9" fill="#e36b96"/>' +
          '<circle cx="7" cy="9" r="1.4" fill="#fff"/>' +
          '<circle cx="13" cy="9" r="1.4" fill="#fff"/>' +
          "</g>";
      }
    }

    return (
      '<svg class="france-map" viewBox="0 0 420 520" role="img" aria-label="Carte illustrée de la France fromagère">' +
      '<rect width="420" height="520" rx="28" fill="#b9dff2"/>' +
      '<ellipse cx="78" cy="70" rx="42" ry="16" fill="#d7f0fb" opacity="0.85"/>' +
      '<ellipse cx="340" cy="54" rx="36" ry="13" fill="#d7f0fb" opacity="0.75"/>' +
      '<path d="M118 78 C150 58, 196 52, 236 62 C268 52, 292 70, 300 96 C322 100, 338 118, 334 142 C348 158, 344 184, 328 198 C340 220, 334 250, 316 266 C322 292, 304 318, 278 328 C262 352, 232 372, 200 368 C168 376, 140 356, 128 330 C104 322, 90 296, 96 270 C78 252, 82 220, 100 204 C86 184, 92 156, 112 142 C96 124, 100 96, 118 78 Z" fill="#8fca7a" stroke="#5e9a52" stroke-width="4"/>' +
      '<path d="M112 142 C78 128, 62 150, 84 168 C96 176, 112 168, 118 156 Z" fill="#8fca7a" stroke="#5e9a52" stroke-width="3"/>' +
      '<path d="M150 78 C158 58, 176 56, 182 76" fill="#8fca7a" stroke="#5e9a52" stroke-width="3"/>' +
      '<path d="M248 300 L270 268 L292 300 Z" fill="#d5e8c4"/>' +
      '<path d="M268 318 L292 282 L314 318 Z" fill="#c5dcb4"/>' +
      '<ellipse cx="352" cy="448" rx="26" ry="38" fill="#8fca7a" stroke="#5e9a52" stroke-width="3"/>' +
      '<circle cx="214" cy="248" r="8" fill="#fff8ee" stroke="#e36b96" stroke-width="3"/>' +
      '<text x="236" y="252" text-anchor="start" class="pin-label">Départ</text>' +
      pins +
      heroMark +
      "</svg>"
    );
  }

  root.FROMAGE_ART = {
    heroSvg: heroSvg,
    cheeseSvg: cheeseSvg,
    franceMap: franceMap
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
