import { connectDatabase, closeDatabase } from "../database/index.js";
import { MemoryService } from "../services/memoryService.js";

async function loadTodoNativeContextIntoMemory() {
  console.log("\n=======================================================");
  console.log(" 📥 Loading TodoNative Codebase Context into MCP Memory");
  console.log("=======================================================\n");

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/agent_memory";

  try {
    await connectDatabase(mongoUri);
    const service = new MemoryService();
    const projectId = "TodoNative";

    // 1. Tech Stack Architecture Decision
    console.log("1. Storing Tech Stack Architecture Decision...");
    await service.createMemory({
      projectId,
      type: "architecture",
      title: "TodoNative Tech Stack & Framework Architecture",
      content: `Expo SDK 54, React Native 0.81.5, React 19.1.0, TypeScript 5.9.2.
- Routing: Expo Router v6 (app/ directory based file routing).
- Styling: NativeWind v2 with Tailwind CSS v3.
- Icons: Lucide React Native & @expo/vector-icons.
- Local Persistence: @react-native-async-storage/async-storage v2.2.0.
- Cloud Database: Firebase Realtime Database v12.6.0 (my-todo-ff220).
- Authentication: Google Sign-In via @react-native-google-signin/google-signin & Firebase Auth.
- Push Notifications: expo-notifications for scheduled todo reminders.`,
      tags: ["stack", "expo", "react-native", "firebase", "nativewind"]
    });
    console.log("   ✅ Tech Stack Memory Saved!");

    // 2. Data Models & Type Definitions
    console.log("\n2. Storing Data Models & API Contracts...");
    await service.createMemory({
      projectId,
      type: "api",
      title: "Todo & User Data Schemas (types.ts)",
      content: `Todo Interface:
{
  id: string,
  title: string,
  description: string,
  date: string (ISO),
  isCompleted: boolean,
  isStarted: boolean,
  timeSpent: number (seconds),
  isTimerRunning: boolean,
  lastTimerStart?: string (ISO),
  logs: { action: 'start' | 'stop' | 'complete', timestamp: string }[],
  allowSnooze?: boolean,
  category: string,
  tags: string[],
  images?: string[],
  reminderId?: string
}

User Interface:
{
  name: string,
  email: string,
  photoURL?: string
}`,
      tags: ["types", "schema", "models", "todo", "user"]
    });
    console.log("   ✅ Data Models Memory Saved!");

    // 3. Firebase & Google Auth Configuration
    console.log("\n3. Storing Firebase & Google Auth Configuration...");
    await service.createMemory({
      projectId,
      type: "decision",
      title: "Firebase Cloud Sync & Google OAuth Config",
      content: `Configured Firebase Realtime Database in Asia Southeast 1 (my-todo-ff220).
- Google OAuth Web Client ID: 417089930440-2hgipoc4bo5of35aqn7mfsehk3aikt4m.apps.googleusercontent.com
- Google OAuth Android Client ID: 417089930440-l9gednc3722ar64rvdkl9e5c91o45g0a.apps.googleusercontent.com
- Feature Flag ENABLE_FIREBASE set to true in config.ts for cloud sync.`,
      tags: ["firebase", "google-signin", "auth", "config"]
    });
    console.log("   ✅ Auth & Cloud Config Memory Saved!");

    // 4. Feature Requirements
    console.log("\n4. Storing App Feature Requirements...");
    await service.createMemory({
      projectId,
      type: "requirement",
      title: "Todo Native App Key Requirements",
      content: `1. Time Tracking & Timer: Ability to start/stop timers on todos with logs history and timeSpent tracking.
2. Notifications & Reminders: Schedule local push notifications using expo-notifications with reminderId tracking.
3. Media Attachments: Attach image URIs to todos using expo-image-picker.
4. Offline First + Cloud Sync: Local storage via AsyncStorage with async sync to Firebase Realtime DB.
5. Categories & Tags Filtering: Categorize todos and filter by tags.`,
      tags: ["requirements", "timer", "notifications", "sync", "features"]
    });
    console.log("   ✅ Feature Requirements Saved!");

    // 5. Verification & Context Breakdown
    console.log("\n5. Fetching Live Memory Context for TodoNative...");
    const context = await service.getProjectContext(projectId);
    console.log("   ✅ Project Summary:", JSON.stringify(context.summary, null, 2));

    console.log("\n=======================================================");
    console.log(" 🎉 TodoNative CODEBASE CONTEXT SUCCESSFULLY LOADED!");
    console.log("=======================================================\n");
  } catch (err) {
    console.error("❌ Error loading TodoNative context:", err.message);
  } finally {
    await closeDatabase();
  }
}

loadTodoNativeContextIntoMemory();
