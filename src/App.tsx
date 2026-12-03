import { useEffect, useState } from "react";
import type { ChatMessage, MissionKey, MissionProgress, PlayerGender, ScreenId } from "./types/game";
import { TopBar } from "./components/TopBar";
import { GuideModal, SoundSettingsModal } from "./components/Modals";
import { StartScreen } from "./components/StartScreen";
import { StoryIntroScreen } from "./components/StoryIntroScreen";
import { ShopMapScreen } from "./components/ShopMapScreen";
import { WarmupMission } from "./components/WarmupMission";
import { KnowledgeMission } from "./components/KnowledgeMission";
import { Mission1Bakery } from "./components/Mission1Bakery";
import { Mission2Warehouse } from "./components/Mission2Warehouse";
import { Mission3Packaging } from "./components/Mission3Packaging";
import { SummaryScreen } from "./components/SummaryScreen";
import { soundFX } from "./utils/sound";

function createInitialProgress(): Record<MissionKey, MissionProgress> {
  return {
    warmup: { completed: false, score: 0, maxScore: 50, correctCount: 1, attemptsCount: 0, hintsUsed: 0 },
    knowledge: { completed: false, score: 0, maxScore: 100, correctCount: 0, attemptsCount: 0, hintsUsed: 0 },
    mission1: { completed: false, score: 0, maxScore: 150, correctCount: 0, attemptsCount: 0, hintsUsed: 0 },
    mission2: { completed: false, score: 0, maxScore: 200, correctCount: 0, attemptsCount: 0, hintsUsed: 0 },
    mission3: { completed: false, score: 0, maxScore: 250, correctCount: 0, attemptsCount: 0, hintsUsed: 0 },
  };
}

function createInitialChats(): Record<MissionKey, ChatMessage[]> {
  return {
    warmup: [],
    knowledge: [
      {
        id: "init-k",
        role: "father",
        text: "Con đọc 4 thẻ kiến thức bên trái nhé. Nếu thấy bước nào còn mơ hồ, con cứ nhắn hỏi Bố ngay ở đây!",
        timestamp: Date.now(),
      },
    ],
    mission1: [
      {
        id: "init-m1",
        role: "father",
        text: "Đơn bánh ngọt đầu tiên nè! Con thử tự đọc đề và làm từng bước nhé. Khó ở bước nào thì gọi Bố gợi ý nha.",
        timestamp: Date.now(),
      },
    ],
    mission2: [
      {
        id: "init-m2",
        role: "father",
        text: "Ở Kho nguyên liệu, Mẹ đã giao đề bài rồi đó. Con thử sức trước, cần gợi ý hướng đi thì nhắn Bố nhé!",
        timestamp: Date.now(),
      },
    ],
    mission3: [
      {
        id: "init-m3",
        role: "father",
        text: "Thử thách của Chị cần con tự lập hệ và giải trọn vẹn. Bố sẽ chỉ gợi mở hướng suy nghĩ chứ không giải thay đâu nhé!",
        timestamp: Date.now(),
      },
    ],
  };
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>("start");
  const [playerGender, setPlayerGender] = useState<PlayerGender>("boy");
  const [progress, setProgress] = useState<Record<MissionKey, MissionProgress>>(createInitialProgress);
  const [chats, setChats] = useState<Record<MissionKey, ChatMessage[]>>(createInitialChats);
  const [aiAvailable, setAiAvailable] = useState<boolean | null>(null);

  const [guideOpen, setGuideOpen] = useState(false);
  const [soundModalOpen, setSoundModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundVolume, setSoundVolume] = useState(0.55);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data: { aiConfigured?: boolean }) => {
        setAiAvailable(Boolean(data.aiConfigured));
      })
      .catch(() => {
        setAiAvailable(false);
      });
  }, []);

  function handleToggleSound(enabled: boolean) {
    setSoundEnabled(enabled);
    soundFX.enabled = enabled;
    if (enabled) soundFX.playClick();
  }

  function handleChangeVolume(vol: number) {
    setSoundVolume(vol);
    soundFX.volume = vol;
  }

  const unlocked: Record<MissionKey | "summary", boolean> = {
    warmup: true,
    knowledge: progress.warmup.completed,
    mission1: progress.knowledge.completed,
    mission2: progress.mission1.completed,
    mission3: progress.mission2.completed,
    summary: progress.mission3.completed,
  };

  const totalScore = (Object.keys(progress) as MissionKey[]).reduce(
    (sum, k) => sum + progress[k].score,
    0
  );
  const completedCount = (Object.keys(progress) as MissionKey[]).filter(
    (k) => progress[k].completed
  ).length;

  function addMessage(mission: MissionKey, msg: ChatMessage) {
    setChats((prev) => ({
      ...prev,
      [mission]: [...prev[mission], msg],
    }));
  }

  function recordHintUsed(mission: MissionKey) {
    setProgress((prev) => ({
      ...prev,
      [mission]: {
        ...prev[mission],
        hintsUsed: prev[mission].hintsUsed + 1,
      },
    }));
  }

  function completeMission(
    mission: MissionKey,
    score: number,
    correctCount: number,
    attemptsCount: number,
    nextScreen: ScreenId
  ) {
    setProgress((prev) => ({
      ...prev,
      [mission]: {
        ...prev[mission],
        completed: true,
        score: Math.max(prev[mission].score, score),
        correctCount: Math.max(prev[mission].correctCount, correctCount),
        attemptsCount: prev[mission].attemptsCount + attemptsCount,
      },
    }));
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetAllMissions() {
    setProgress(createInitialProgress());
    setChats(createInitialChats());
    setScreen("map");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-[#FAF4EA] text-[#2C1E16]">
      {screen !== "start" && screen !== "story" && (
        <TopBar
          currentScreen={screen}
          playerGender={playerGender}
          totalScore={totalScore}
          completedCount={completedCount}
          totalMissions={5}
          soundEnabled={soundEnabled}
          onNavigateMap={() => setScreen("map")}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenSound={() => setSoundModalOpen(true)}
          onGoStart={() => setScreen("start")}
        />
      )}

      {screen === "start" && (
        <StartScreen
          playerGender={playerGender}
          soundEnabled={soundEnabled}
          onSelectGender={setPlayerGender}
          onStartGame={() => setScreen("story")}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenSound={() => setSoundModalOpen(true)}
        />
      )}

      {screen === "story" && (
        <StoryIntroScreen
          playerGender={playerGender}
          onFinishStory={() => setScreen("map")}
        />
      )}

      {screen === "map" && (
        <ShopMapScreen
          playerGender={playerGender}
          progress={progress}
          unlocked={unlocked}
          totalScore={totalScore}
          onEnterScreen={(target) => {
            setScreen(target);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {screen === "warmup" && (
        <WarmupMission
          alreadyCompleted={progress.warmup.completed}
          onComplete={(score) => completeMission("warmup", score, 1, 1, "knowledge")}
        />
      )}

      {screen === "knowledge" && (
        <KnowledgeMission
          playerGender={playerGender}
          messages={chats.knowledge}
          aiAvailable={aiAvailable}
          hintsUsed={progress.knowledge.hintsUsed}
          onAddMessage={(msg) => addMessage("knowledge", msg)}
          onHintUsed={() => recordHintUsed("knowledge")}
          onComplete={(score, correctCount, attempts) =>
            completeMission("knowledge", score, correctCount, attempts, "mission1")
          }
        />
      )}

      {screen === "mission1" && (
        <Mission1Bakery
          playerGender={playerGender}
          messages={chats.mission1}
          aiAvailable={aiAvailable}
          hintsUsed={progress.mission1.hintsUsed}
          onAddMessage={(msg) => addMessage("mission1", msg)}
          onHintUsed={() => recordHintUsed("mission1")}
          onComplete={(score, correctCount, attempts) =>
            completeMission("mission1", score, correctCount, attempts, "mission2")
          }
        />
      )}

      {screen === "mission2" && (
        <Mission2Warehouse
          playerGender={playerGender}
          messages={chats.mission2}
          aiAvailable={aiAvailable}
          hintsUsed={progress.mission2.hintsUsed}
          onAddMessage={(msg) => addMessage("mission2", msg)}
          onHintUsed={() => recordHintUsed("mission2")}
          onComplete={(score, correctCount, attempts) =>
            completeMission("mission2", score, correctCount, attempts, "mission3")
          }
        />
      )}

      {screen === "mission3" && (
        <Mission3Packaging
          playerGender={playerGender}
          messages={chats.mission3}
          aiAvailable={aiAvailable}
          hintsUsed={progress.mission3.hintsUsed}
          onAddMessage={(msg) => addMessage("mission3", msg)}
          onHintUsed={() => recordHintUsed("mission3")}
          onComplete={(score, correctCount, attempts) =>
            completeMission("mission3", score, correctCount, attempts, "summary")
          }
        />
      )}

      {screen === "summary" && (
        <SummaryScreen
          playerGender={playerGender}
          progress={progress}
          totalScore={totalScore}
          onReviewKnowledge={() => setScreen("knowledge")}
          onReplayMission={resetAllMissions}
          onBackToMap={() => setScreen("map")}
        />
      )}

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <SoundSettingsModal
        open={soundModalOpen}
        soundEnabled={soundEnabled}
        volume={soundVolume}
        onToggleSound={handleToggleSound}
        onChangeVolume={handleChangeVolume}
        onClose={() => setSoundModalOpen(false)}
      />
    </div>
  );
}
