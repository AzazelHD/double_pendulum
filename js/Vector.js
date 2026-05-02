export class Vector {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  add(other) {
    return new Vector(this.x + other.x, this.y + other.y);
  }

  sub(other) {
    return new Vector(this.x - other.x, this.y - other.y);
  }

  scale(factor) {
    return new Vector(this.x * factor, this.y * factor);
  }

  clone() {
    return new Vector(this.x, this.y);
  }
}
