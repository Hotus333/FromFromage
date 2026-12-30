/* Illustrations originales en SVG, dessinées pour FromFromage. */
(function (root) {
  "use strict";

  function heroSvg(hero, size) {
    var s = size || 120;
    var skin = "#f3c7a6";
    var hair = "#6a3b2a";
    var shirt = hero.color;
    var back = "";
    var front = "";

    if (hero.look === "basile") {
      skin = "#c9845a";
      hair = "#2d211c";
      back = '<path d="M36 58 Q34 32 60 28 Q86 32 84 58 L78 48 Q60 40 42 48 Z" fill="' + hair + '"/>';
      front =
        '<path d="M40 50 Q60 36 80 50 Q72 42 60 42 Q48 42 40 50 Z" fill="' + hair + '"/>' +
        '<rect x="80" y="82" width="16" height="20" rx="4" fill="#8d5a32"/>' +
        '<path d="M44 90 Q60 100 76 90" fill="none" stroke="#f4d7b0" stroke-width="5" stroke-linecap="round"/>';
    } else if (hero.look === "noisette") {
      skin = "#f0d2b6";
      hair = "#3c2a48";
      back = '<path d="M32 70 Q28 32 60 26 Q92 32 88 70 L80 52 Q60 40 40 52 Z" fill="' + hair + '"/>';
      front =
        '<path d="M38 50 Q60 34 82 50 Q74 42 60 42 Q46 42 38 50 Z" fill="' + hair + '"/>' +
        '<circle cx="51" cy="61" r="8" fill="none" stroke="#5c4a3a" stroke-width="1.8"/>' +
        '<circle cx="69" cy="61" r="8" fill="none" stroke="#5c4a3a" stroke-width="1.8"/>' +
        '<path d="M59 61 H61" stroke="#5c4a3a" stroke-width="1.8"/>' +
        '<rect x="78" y="86" width="14" height="18" rx="2" fill="#f7efe2" stroke="#c9a27a"/>';
    } else if (hero.look === "pepito") {
      skin = "#e7b892";
      hair = "#8a5632";
      back =
        '<circle cx="40" cy="48" r="10" fill="' + hair + '"/>' +
        '<circle cx="54" cy="36" r="11" fill="' + hair + '"/>' +
        '<circle cx="70" cy="36" r="11" fill="' + hair + '"/>' +
        '<circle cx="82" cy="50" r="10" fill="' + hair + '"/>';
      front = '<path d="M42 90 Q60 102 78 90" fill="none" stroke="#f3d7b4" stroke-width="6" stroke-linecap="round"/>';
    } else {
      back =
        '<path d="M32 68 Q28 30 60 24 Q92 30 88 68 L80 46 Q60 36 40 46 Z" fill="' + hair + '"/>' +
        '<path d="M34 68 Q24 96 40 108" fill="none" stroke="' + hair + '" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M86 68 Q96 96 80 108" fill="none" stroke="' + hair + '" stroke-width="8" stroke-linecap="round"/>';
      front =
        '<path d="M40 50 Q60 34 80 50 Q70 42 60 42 Q50 42 40 50 Z" fill="' + hair + '"/>' +
        '<circle cx="80" cy="40" r="6" fill="' + hero.accent + '"/>';
    }

    var body =
      back +
      '<ellipse cx="60" cy="104" rx="28" ry="16" fill="' + shirt + '"/>' +
      '<rect x="52" y="78" width="16" height="14" rx="6" fill="' + skin + '"/>' +
      '<circle cx="60" cy="60" r="22" fill="' + skin + '"/>' +
      front +
      '<circle cx="52" cy="61" r="2.6" fill="#3b2a28"/>' +
      '<circle cx="68" cy="61" r="2.6" fill="#3b2a28"/>' +
      '<circle cx="46" cy="69" r="3.2" fill="#efb0a4" opacity="0.8"/>' +
      '<circle cx="74" cy="69" r="3.2" fill="#efb0a4" opacity="0.8"/>' +
      '<path d="M52 73 Q60 79 68 73" fill="none" stroke="#b56862" stroke-width="2" stroke-linecap="round"/>';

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
    var map = root.FROMAGE_MAP;
    var areaByDept = {};
    var colors = {
      normandie: "#f6d58a",
      touraine: "#f3c1d4",
      brie: "#f7e3a1",
      vosges: "#c9ddb0",
      jura: "#f0c48a",
      savoie: "#b9d7ef",
      aveyron: "#e7c6a4",
      corse: "#f2d0a8"
    };
    Object.keys(map.areas).forEach(function (areaId) {
      map.areas[areaId].forEach(function (code) {
        areaByDept[code] = areaId;
      });
    });

    var land = map.departments.map(function (dept) {
      var areaId = areaByDept[dept.code];
      var fill = areaId ? colors[areaId] : "#d7ebc8";
      return '<path d="' + dept.d + '" fill="' + fill + '" stroke="#6f9a62" stroke-width="0.7"/>';
    }).join("");

    var outlines = map.regions.map(function (region) {
      return '<path d="' + region.d + '" fill="none" stroke="#4f7d48" stroke-width="1.6"/>';
    }).join("");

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
        '<circle cx="' + region.x + '" cy="' + region.y + '" r="16" fill="transparent"/>' +
        '<circle cx="' + region.x + '" cy="' + region.y + '" r="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.4"/>' +
        '<circle cx="' + region.x + '" cy="' + region.y + '" r="3.4" fill="' + (done ? "#fff8ee" : "#e7a23a") + '"/>' +
        '<text x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '" class="pin-label">' + label + "</text>" +
        "</g>"
      );
    }).join("");

    var heroMark = "";
    if (state) {
      var place = state.locationId === data.START.id ? data.START : data.regionById(state.locationId);
      if (place) {
        heroMark =
          '<g class="hero-mark" transform="translate(' + (place.x + 8) + " " + (place.y - 22) + ')">' +
          '<circle cx="10" cy="10" r="9" fill="#e36b96"/>' +
          '<circle cx="7" cy="9" r="1.4" fill="#fff"/>' +
          '<circle cx="13" cy="9" r="1.4" fill="#fff"/>' +
          "</g>";
      }
    }

    var start = map.places.depart;
    return (
      '<svg class="france-map" viewBox="' + map.viewBox + '" role="img" aria-label="Carte de France avec les régions fromagères">' +
      '<rect width="' + map.width + '" height="' + map.height + '" rx="28" fill="#d7e6ea"/>' +
      land +
      outlines +
      '<circle cx="' + start.x + '" cy="' + start.y + '" r="6" fill="#fff8ee" stroke="#e36b96" stroke-width="2.4"/>' +
      '<text x="' + (start.x + 10) + '" y="' + (start.y + 16) + '" text-anchor="start" class="pin-label">Départ</text>' +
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
