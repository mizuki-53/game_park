import { forwardRef } from 'react';

/** 水槽の枠。children は内側いっぱいに重ねて表示される */
export const Aquarium = forwardRef(function Aquarium({ children, overlay, onPointerDown }, ref) {
  return (
    <div
      className="relative w-full h-full max-w-5xl bg-white border-[6px] sm:border-[12px] border-frame rounded-[30px] sm:rounded-[60px] shadow-2xl overflow-hidden"
      onPointerDown={onPointerDown}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-sky-50 to-sky-100 opacity-60" />
      {/* この要素のサイズを測って魚の大きさを決める */}
      <div ref={ref} className="absolute inset-0 z-10">
        {children}
      </div>
      {overlay}
    </div>
  );
});
