import { useRef } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";

type CardType = "DEBIT" | "CREDIT";
type AccountType = "SAVINGS" | "CURRENT";
type CardStatus = "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED" | "BLOCKED";
type CardSize = "sm" | "md" | "lg";

interface BankCardVisualProps {
  cardType: CardType;
  accountType: AccountType;
  holderName: string;
  cardNumber?: string | null;
  expiryDate?: string | null;
  status?: CardStatus;
  size?: CardSize;
  interactive?: boolean;
}

const sizeMap: Record<CardSize, { width: number; height: number; textScale: string }> = {
  sm: { width: 260, height: 164, textScale: "text-[10px]" },
  md: { width: 380, height: 240, textScale: "text-xs" },
  lg: { width: 520, height: 328, textScale: "text-sm" },
};

const numberSizeMap: Record<CardSize, string> = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-xl",
};

const paddingMap: Record<CardSize, string> = {
  sm: "p-3",
  md: "p-5",
  lg: "p-7",
};

const getGradientStyle = (cardType: CardType, accountType: AccountType): React.CSSProperties => {
  if (cardType === "CREDIT") return { background: "linear-gradient(to bottom right, hsl(215 14% 34%), hsl(215 16% 12%), hsl(240 5% 10%))" };
  if (accountType === "SAVINGS") return { background: "linear-gradient(to bottom right, hsl(245 58% 51%), hsl(263 70% 50%), hsl(270 68% 38%))" };
  return { background: "linear-gradient(to bottom right, hsl(160 84% 39%), hsl(175 84% 32%), hsl(187 94% 37%))" };
};

export default function BankCardVisual({
  cardType,
  accountType,
  holderName,
  cardNumber,
  expiryDate,
  status = "ACTIVE",
  size = "md",
  interactive = false,
}: BankCardVisualProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const rotateX = useTransform(mouseY, [0, 1], [8, -8]);
  const rotateY = useTransform(mouseX, [0, 1], [-8, 8]);

  const { width, height, textScale } = sizeMap[size];
  const numberSize = numberSizeMap[size];
  const padding = paddingMap[size];
  const gradientStyle = getGradientStyle(cardType, accountType);
  const displayNumber = cardNumber || "•••• •••• •••• ••••";
  const displayExpiry = expiryDate || "MM/YY";
  const isPending = status === "PENDING";
  const isBlocked = status === "BLOCKED";

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const cardContent = (
    <>
      {/* Background gradient */}
      <div className={`absolute inset-0 ${isPending ? "grayscale opacity-60" : ""}`} style={gradientStyle} />

      {/* Shine overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.10) 0%, transparent 50%, rgba(255,255,255,0.04) 100%)",
        }}
      />

      {/* Gold shimmer for credit cards */}
      {cardType === "CREDIT" && !isPending && (
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div
            className="absolute top-1/2 left-0 right-0 h-[1px]"
            style={{ background: "linear-gradient(90deg, transparent, #d4af37, transparent)" }}
          />
        </div>
      )}

      {/* Blocked overlay */}
      {isBlocked && <div className="absolute inset-0 bg-destructive/20 pointer-events-none" />}

      {/* Card content */}
      <div className={`relative z-10 flex flex-col justify-between h-full ${padding}`}>
        <div className="flex items-center justify-between">
          <span className={`font-display italic font-semibold ${size === "lg" ? "text-lg" : "text-sm"} text-foreground`}>
            ⚡ NeoBank
          </span>
          <span className={`${textScale} font-semibold tracking-wider text-foreground/80`}>
            {cardType === "CREDIT" ? <span className="italic">VISA</span> : "DEBIT"}
          </span>
        </div>

        <div className="mt-2">
          <div
            className="rounded-[2px]"
            style={{
              width: size === "sm" ? 20 : size === "md" ? 28 : 36,
              height: size === "sm" ? 14 : size === "md" ? 20 : 26,
              background: "linear-gradient(to bottom right, hsl(48 96% 70%), hsl(43 96% 56%))",
            }}
          />
        </div>

        <div className={`font-mono ${numberSize} tracking-[0.2em] text-foreground mt-auto`}>
          {displayNumber}
        </div>

        <div className="flex items-end justify-between mt-2">
          <div>
            <div className={`${textScale} text-foreground/60 mb-0.5`}>CARD HOLDER</div>
            <div className={`${textScale} font-medium tracking-wide text-foreground uppercase`}>{holderName}</div>
          </div>
          <div className="text-right">
            <div className={`${textScale} text-foreground/60 mb-0.5`}>EXPIRES</div>
            <div className={`${textScale} font-mono text-foreground`}>{displayExpiry}</div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-1">
          <span className={`${textScale} text-foreground/50 tracking-wider`}>{accountType} ACCOUNT</span>
          <span className={`${textScale} text-foreground/50`}>{cardType}</span>
        </div>
      </div>

      {/* Status overlays */}
      {isPending && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/40">
          <span className="px-4 py-1.5 rounded-full bg-neo-warningMuted text-neo-warning text-sm font-medium border border-neo-warning/30">
            PENDING APPROVAL
          </span>
        </div>
      )}
      {isBlocked && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/30">
          <span className="px-4 py-1.5 rounded-full bg-neo-dangerMuted text-neo-danger text-sm font-medium border border-neo-danger/30">
            BLOCKED
          </span>
        </div>
      )}
    </>
  );

  if (interactive) {
    return (
      <div style={{ perspective: 1000 }}>
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ rotateX, rotateY, width, height }}
          transition={{ type: "spring" as const, stiffness: 200, damping: 20 }}
          className="relative overflow-hidden rounded-2xl cursor-pointer"
        >
          {cardContent}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl" style={{ width, height }}>
      {cardContent}
    </div>
  );
}
