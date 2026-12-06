# SSA experiment

Reproduce the article's compiler observations with `clang -O2 -S -emit-llvm ssa.ll -o optimized.ll`.

Clang 17.0.0, target x86_64-unknown-linux-gnu. Observed optimized bodies (attributes omitted): same selects the operand then adds 1; may_alias preserves both loads, store, subtract; disjoint retains only store and returns 0. llvmlite 0.47.0 / LLVM 20.1.8 accepted the module and rejected a separate function using a branch-local definition outside its dominance region. No timing measurements.

```llvm
define i32 @same(i1 %c, i32 %a, i32 %b) {
entry:
  br i1 %c, label %left, label %right
left:
  %l = add i32 %a, 1
  br label %join
right:
  %r = add i32 %b, 1
  br label %join
join:
  %x = phi i32 [ %l, %left ], [ %r, %right ]
  ret i32 %x
}
define i32 @may_alias(ptr %p, ptr %q) {
entry:
  %a = load i32, ptr %p, align 4
  store i32 7, ptr %q, align 4
  %b = load i32, ptr %p, align 4
  %r = sub i32 %b, %a
  ret i32 %r
}
define i32 @disjoint(ptr noalias %p, ptr noalias %q) {
entry:
  %a = load i32, ptr %p, align 4
  store i32 7, ptr %q, align 4
  %b = load i32, ptr %p, align 4
  %r = sub i32 %b, %a
  ret i32 %r
}
```
