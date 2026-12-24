import { defineHandler } from "void";
import { html } from "void/html";

// GET / — show a simple HTML page
export const GET = defineHandler(async (c) => {
  return c.html(
    await html`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Hello World</title>
    <style>
      body {
        margin: 2rem;
        background: #fff;
        color: #111;
        font-family: sans-serif;
      }
    </style>
  </head>
  <body>
    <h1>Hello World</h1>
  </body>
</html>`,
  );
});
