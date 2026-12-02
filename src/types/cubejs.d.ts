declare module 'cubejs' {
  export default class Cube {
    constructor();
    static fromString(facelets: string): Cube;
    static initSolver(): void;
    static random(): Cube;
    solve(maxDepth?: number): string;
    asString(): string;
    move(algorithm: string): Cube;
  }
}
