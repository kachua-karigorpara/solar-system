const PIC = {};
(PIC.sun = new Image()).src = "images/sun.png";
(PIC.earth = new Image()).src = "images/earth.png";
(PIC.moon = new Image()).src = "images/moon.png";
function picture(ctx, img, x, y, r, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.drawImage(img, -r, -r, r * 2, r * 2);
  ctx.restore();
}
