import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MapPanel } from "../src/app/Atlas";
import { initial, replace, states, link } from "../src/atlas";
import regions from "../src/regions.json";

type Point = [number, number];

const shapes = Object.entries(regions).map(([code, raw]) => {
  const [x, y, ...coords] = raw.split(" ").map(Number);
  const vertices: Point[] = [];
  for (let i = 0; i < coords.length; i += 2) {
    vertices.push([coords[i], coords[i + 1]]);
  }
  return { code, anchor: [x, y] as Point, vertices };
});

// SVG defaults to nonzero winding. Count a point on an edge as inside.
function contains(vertices: Point[], [x, y]: Point) {
  let winding = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [ax, ay] = vertices[i];
    const [bx, by] = vertices[(i + 1) % vertices.length];
    const cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (
      cross === 0 &&
      x >= Math.min(ax, bx) && x <= Math.max(ax, bx) &&
      y >= Math.min(ay, by) && y <= Math.max(ay, by)
    ) return true;
    if (ay <= y && by > y && cross > 0) winding++;
    if (ay > y && by <= y && cross < 0) winding--;
  }
  return winding !== 0;
}

function hits(point: Point) {
  return shapes.filter(({ vertices }) => contains(vertices, point)).map(({ code }) => code);
}

function target(point: Point) {
  // The last painted polygon receives the click.
  const matches = hits(point);
  return matches[matches.length - 1];
}

function renderMap(inspect?: (props: Record<string, unknown>) => void) {
  // tsx uses the classic JSX transform outside Next.
  const globals = globalThis as typeof globalThis & { React?: typeof React };
  const previous = globals.React;
  globals.React = {
    ...React,
    createElement: ((
      type: React.ElementType,
      props: Record<string, unknown> | null,
      ...children: React.ReactNode[]
    ) => {
      if (props && inspect) inspect(props);
      return React.createElement(type, props, ...children);
    }) as typeof React.createElement,
  };
  try {
    return renderToStaticMarkup(React.createElement(MapPanel, {view: initial, go: v => { location.hash = link(v); }}));
  } finally {
    if (previous) globals.React = previous;
    else Reflect.deleteProperty(globals, "React");
  }
}

test("the audited artwork and rendered SVG share a frame and paint order", () => {
  const png = readFileSync("public/frosted.png");
  assert.equal(
    createHash("sha256").update(png).digest("hex"),
    "1b7b74770400679775c372d3d59e3bac3bda3e758b995978183bbf66d464f10f",
    "Review the sampled points against the replacement artwork",
  );
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1671, 941]);

  const html = renderMap();
  assert.match(html, /<img [^>]*src="\/frosted.png"/);
  assert.match(html, /<svg id="hit" viewBox="0 0 1671 941"/);
  const polygons = [...html.matchAll(/<polygon data-state="(\w+)" points="([^"]+)"/g)];
  assert.deepEqual(
    polygons.map(([, code, points]) => [code, points]),
    shapes.map(({ code, vertices }) => [code, vertices.flat().join(" ")]),
  );
  const pins = [...html.matchAll(/class="pin" data-state="\w+" style="[^"]*left:([\d.]+)%;top:([\d.]+)%">(\w+)/g)];
  assert.deepEqual(
    pins.map(([, x, y, code]) => [code, Math.round(+x * 16.71), Math.round(+y * 9.41)]),
    [["WA", 332, 223], ["IN", 1166, 386]],
  );
});

test("all 51 pin anchors resolve to their own place, including the insets and DC", () => {
  assert.equal(shapes.length, 51);
  assert.deepEqual(shapes.map(({ code }) => code).sort(), [...states].sort());
  for (const { code, anchor, vertices } of shapes) {
    assert.ok(vertices.length >= 3 && vertices.flat().every(Number.isFinite), code);
    assert.equal(target(anchor), code, code);
  }
});

test("later polygons win overlaps, including the DC callout", () => {
  assert.equal(target([310, 254]), "OR");
  assert.deepEqual(hits([1038, 260]), ["WI", "MI"]);
  assert.equal(target([1038, 260]), "MI");
  assert.deepEqual(hits([1426, 395]), ["MD", "DC"]);
  assert.deepEqual(hits([1412, 400]), ["VA", "DC"]);
  assert.equal(target([1426, 395]), "DC");
  assert.equal(target([1412, 400]), "DC");
});

test("sampled seams and inset targets follow the frosted artwork", () => {
  assert.deepEqual(hits([310, 248]), ["WA"]);
  assert.deepEqual(hits([310, 250]), ["WA"]);
  assert.deepEqual(hits([310, 260]), ["OR"]);
  assert.equal(target([600, 458]), "CO");
  assert.equal(target([600, 460]), "CO");
  assert.equal(target([600, 464]), "NM");
  assert.equal(target([195, 665]), "AK");
  assert.equal(target([195, 680]), "AK");
  assert.equal(target([590, 725]), undefined);
  assert.equal(target([591, 750]), "HI");
  assert.equal(target([455, 686]), "HI");
  assert.equal(target([590, 790]), undefined);
  assert.equal(target([1280, 313]), undefined);
});

test("rounded CSS touch points on small states use the fitted map, not the viewport", () => {
  // Measured SVG bounds, in CSS pixels. This models a point before browser
  // touch adjustment. See docs/research/map-coverage.md for actual tap results.
  for (const [left, top, width] of [
    [5.09375, 207.984375, 309.828125],
    [6.203125, 189.515625, 377.609375],
    [12.328125, 237.578125, 833.28125],
  ]) {
    const scale = width / 1671;
    const at = (x: number, y: number) => target([(x - left) / scale, (y - top) / scale]);
    for (const { code, anchor: [x, y] } of shapes) {
      const hit = at(Math.round(left + x * scale), Math.round(top + y * scale));
      assert.equal(hit, code, code + " at map width " + width);
    }
  }
});

test("nearby phone taps can cross from DC into Delaware or miss a raised label", () => {
  const scale = 309.828125 / 1671;
  const at = (x: number, y: number) => target([(x - 5.09375) / scale, (y - 207.984375) / scale]);
  assert.equal(at(268, 281), "DC");
  assert.equal(at(272, 281), "DE");
  assert.equal(at(283, 267), "RI");
  assert.equal(at(283, 229), undefined);
  assert.equal(at(268, 271), "PA");
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /\.pin\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.pin\.raised\s*\{[^}]*margin-top:\s*-28px/);
});

test("a map selection replaces the right place or swaps when tapping the left", () => {
  assert.deepEqual(replace(initial, "DC"), { ...initial, b: "DC" });
  assert.deepEqual(replace(initial, "WA"), { ...initial, a: "IN", b: "WA" });
});

test("polygon clicks use the original press and consume badge suppression once", (t) => {
  let map!: React.HTMLAttributes<HTMLDivElement>;
  let polygon!: React.SVGAttributes<SVGPolygonElement>;
  renderMap((props) => {
    if (props.id === "map") map = props;
    if (props["data-state"] === "CT") polygon = props;
  });
  const pin = {
    getBoundingClientRect: () => ({ left: 255, right: 281, top: 262, bottom: 279 }),
  };
  class Polygon {
    dataset = { state: "MA" };
  }
  const ma = new Polygon();
  const currentTarget = {
    querySelectorAll: () => [pin],
    contains: (hit: unknown) => hit === ma,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1671, height: 941 }),
  };
  const selections = t.mock.fn();
  const install = (key: string, value: unknown) => {
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => Reflect.deleteProperty(globalThis, key));
  };
  install("SVGPolygonElement", Polygon);
  install("document", {
    elementFromPoint: (x: number, y: number) => {
      if (x === 341 && y === 258) return ma;
      if (x === 332 && y === 225) return ma;
      return null;
    },
  });
  install("getComputedStyle", () => ({ borderTopLeftRadius: "15px" }));
  install("location", { set hash(value: string) { selections(value); } });

  function press(clientX: number, clientY: number) {
    map.onPointerDownCapture!({
      currentTarget, clientX, clientY, pointerId: 2, pointerType: "touch",
    } as unknown as React.PointerEvent<HTMLDivElement>);
  }
  function click(detail = 1, pointerId = 2) {
    polygon.onClick!({
      detail, nativeEvent: { pointerId, clientX: 339, clientY: 263 },
    } as unknown as React.MouseEvent<SVGPolygonElement>);
    const selected = selections.mock.calls[0]?.arguments[0];
    selections.mock.resetCalls();
    return selected;
  }

  press(268, 271);
  assert.equal(click(), undefined);
  assert.match(click(), /\/CT\//);
  press(256, 263); // Outside the rounded corner
  assert.match(click(), /\/CT\//);
  press(268, 271);
  press(268, 281); // Exposed dot, even when the click moves into the label
  assert.match(click(), /\/CT\//);
  press(268, 271);
  map.onPointerCancelCapture!({ pointerId: 2 } as React.PointerEvent<HTMLDivElement>);
  assert.match(click(), /\/CT\//);
  press(268, 271);
  assert.match(click(0), /\/CT\//);
  press(268, 271);
  assert.match(click(1, 3), /\/CT\//);

  press(332, 225); // The WA dot swaps the pair even if Chromium clicks CT.
  assert.match(click(), /\/IN\/WA\//);

  // Chromium can dispatch the click to a different polygon from the press.
  press(341, 258);
  assert.match(click(), /\/MA\//);
  assert.match(click(), /\/CT\//);
  press(341, 258);
  assert.match(click(1, 3), /\/CT\//);
  press(341, 258);
  map.onPointerCancelCapture!({ pointerId: 2 } as React.PointerEvent<HTMLDivElement>);
  assert.match(click(), /\/CT\//);
});
