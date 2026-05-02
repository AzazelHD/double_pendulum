export class DoublePendulum {
  constructor({
    originX,
    originY,
    theta1,
    theta2,
    l1,
    l2,
    m1,
    m2,
    gravity,
    color,
    trailLength,
    damping = 0,
    rodWidth = 2,
    bob1Radius = 6,
    bob2Radius = 8,
    trailWidth = 1.5,
  }) {
    this.originX = originX;
    this.originY = originY;

    this.state = {
      theta1,
      omega1: 0,
      theta2,
      omega2: 0,
    };

    this.l1 = l1;
    this.l2 = l2;
    this.m1 = m1;
    this.m2 = m2;
    this.g = gravity;
    this.damping = damping;
    this.color = color;
    this.trailLength = trailLength;
    this.rodWidth = rodWidth;
    this.bob1Radius = bob1Radius;
    this.bob2Radius = bob2Radius;
    this.trailWidth = trailWidth;
    this.trail = [];
  }

  setOrigin(x, y) {
    this.originX = x;
    this.originY = y;
  }

  setLengths(l1, l2) {
    this.l1 = l1;
    this.l2 = l2;
  }

  derivatives(state) {
    const { theta1, omega1, theta2, omega2 } = state;
    const { m1, m2, l1, l2, g, damping } = this;
    const delta = theta1 - theta2;

    const denom1 = l1 * (2 * m1 + m2 - m2 * Math.cos(2 * theta1 - 2 * theta2));
    const denom2 = l2 * (2 * m1 + m2 - m2 * Math.cos(2 * theta1 - 2 * theta2));

    const alpha1Num =
      -g * (2 * m1 + m2) * Math.sin(theta1) -
      m2 * g * Math.sin(theta1 - 2 * theta2) -
      2 * Math.sin(delta) * m2 * (omega2 * omega2 * l2 + omega1 * omega1 * l1 * Math.cos(delta));

    const alpha2Num =
      2 *
      Math.sin(delta) *
      (omega1 * omega1 * l1 * (m1 + m2) +
        g * (m1 + m2) * Math.cos(theta1) +
        omega2 * omega2 * l2 * m2 * Math.cos(delta));

    return {
      theta1Dot: omega1,
      omega1Dot: alpha1Num / denom1 - damping * omega1,
      theta2Dot: omega2,
      omega2Dot: alpha2Num / denom2 - damping * omega2,
    };
  }

  addState(base, delta, factor) {
    return {
      theta1: base.theta1 + delta.theta1Dot * factor,
      omega1: base.omega1 + delta.omega1Dot * factor,
      theta2: base.theta2 + delta.theta2Dot * factor,
      omega2: base.omega2 + delta.omega2Dot * factor,
    };
  }

  update(dt) {
    const s = this.state;
    const k1 = this.derivatives(s);
    const k2 = this.derivatives(this.addState(s, k1, dt * 0.5));
    const k3 = this.derivatives(this.addState(s, k2, dt * 0.5));
    const k4 = this.derivatives(this.addState(s, k3, dt));

    s.theta1 += (dt / 6) * (k1.theta1Dot + 2 * k2.theta1Dot + 2 * k3.theta1Dot + k4.theta1Dot);
    s.omega1 += (dt / 6) * (k1.omega1Dot + 2 * k2.omega1Dot + 2 * k3.omega1Dot + k4.omega1Dot);
    s.theta2 += (dt / 6) * (k1.theta2Dot + 2 * k2.theta2Dot + 2 * k3.theta2Dot + k4.theta2Dot);
    s.omega2 += (dt / 6) * (k1.omega2Dot + 2 * k2.omega2Dot + 2 * k3.omega2Dot + k4.omega2Dot);

    const { x2, y2 } = this.getPositions();
    this.trail.push({ x: x2, y: y2 });
    if (this.trail.length > this.trailLength) {
      this.trail.shift();
    }
  }

  getPositions() {
    const { theta1, theta2 } = this.state;
    const x1 = this.originX + this.l1 * Math.sin(theta1);
    const y1 = this.originY + this.l1 * Math.cos(theta1);
    const x2 = x1 + this.l2 * Math.sin(theta2);
    const y2 = y1 + this.l2 * Math.cos(theta2);

    return { x1, y1, x2, y2 };
  }

  drawTrail(ctx) {
    if (this.trail.length < 2) {
      return;
    }

    for (let i = 1; i < this.trail.length; i += 1) {
      const a = this.trail[i - 1];
      const b = this.trail[i];
      const alpha = i / this.trail.length;

      ctx.strokeStyle = this.color;
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = this.trailWidth;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
  }

  draw(ctx) {
    const { x1, y1, x2, y2 } = this.getPositions();

    this.drawTrail(ctx);

    ctx.strokeStyle = "rgba(203, 213, 225, 0.45)";
    ctx.lineWidth = this.rodWidth;
    ctx.beginPath();
    ctx.moveTo(this.originX, this.originY);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.fillStyle = this.color;

    ctx.beginPath();
    ctx.arc(x1, y1, this.bob1Radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x2, y2, this.bob2Radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
