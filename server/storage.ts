import { 
  users, userProgress, achievements, gameStates,
  type User, type InsertUser, 
  type UserProgress, type InsertUserProgress,
  type Achievement, type InsertAchievement,
  type GameState, type InsertGameState
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Progress operations
  getUserProgress(userId: number): Promise<UserProgress[]>;
  getProgressByModule(userId: number, moduleId: string): Promise<UserProgress[]>;
  createProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateProgress(id: number, updates: Partial<UserProgress>): Promise<UserProgress | undefined>;

  // Achievement operations
  getUserAchievements(userId: number): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  // Game state operations
  getGameState(userId: number, gameId: string): Promise<GameState | undefined>;
  createGameState(gameState: InsertGameState): Promise<GameState>;
  updateGameState(id: number, updates: Partial<GameState>): Promise<GameState | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private userProgress: Map<number, UserProgress>;
  private achievements: Map<number, Achievement>;
  private gameStates: Map<number, GameState>;
  private currentUserId: number;
  private currentProgressId: number;
  private currentAchievementId: number;
  private currentGameStateId: number;

  constructor() {
    this.users = new Map();
    this.userProgress = new Map();
    this.achievements = new Map();
    this.gameStates = new Map();
    this.currentUserId = 1;
    this.currentProgressId = 1;
    this.currentAchievementId = 1;
    this.currentGameStateId = 1;

    // Create a default user for demo
    this.createUser({
      username: "emma_student",
      name: "Emma",
      gradeLevel: "3-5",
      points: 1250,
      theme: "light"
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id,
      points: insertUser.points || 0,
      avatar: insertUser.avatar || null,
      parentalControls: insertUser.parentalControls || false,
      theme: insertUser.theme || "light",
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUserProgress(userId: number): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(progress => progress.userId === userId);
  }

  async getProgressByModule(userId: number, moduleId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(
      progress => progress.userId === userId && progress.moduleId === moduleId
    );
  }

  async createProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const id = this.currentProgressId++;
    const progress: UserProgress = {
      ...insertProgress,
      id,
      lessonId: insertProgress.lessonId || null,
      gameId: insertProgress.gameId || null,
      completed: insertProgress.completed || false,
      score: insertProgress.score || 0,
      timeSpent: insertProgress.timeSpent || 0,
      attempts: insertProgress.attempts || 0,
      lastAccessed: new Date()
    };
    this.userProgress.set(id, progress);
    return progress;
  }

  async updateProgress(id: number, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const progress = this.userProgress.get(id);
    if (!progress) return undefined;
    
    const updated = { ...progress, ...updates, lastAccessed: new Date() };
    this.userProgress.set(id, updated);
    return updated;
  }

  async getUserAchievements(userId: number): Promise<Achievement[]> {
    return Array.from(this.achievements.values()).filter(achievement => achievement.userId === userId);
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const id = this.currentAchievementId++;
    const achievement: Achievement = {
      ...insertAchievement,
      id,
      description: insertAchievement.description || null,
      points: insertAchievement.points || 0,
      unlockedAt: new Date()
    };
    this.achievements.set(id, achievement);
    return achievement;
  }

  async getGameState(userId: number, gameId: string): Promise<GameState | undefined> {
    return Array.from(this.gameStates.values()).find(
      state => state.userId === userId && state.gameId === gameId
    );
  }

  async createGameState(insertGameState: InsertGameState): Promise<GameState> {
    const id = this.currentGameStateId++;
    const gameState: GameState = {
      ...insertGameState,
      id,
      level: insertGameState.level || 1,
      currentData: insertGameState.currentData || null,
      highScore: insertGameState.highScore || 0,
      lastPlayed: new Date()
    };
    this.gameStates.set(id, gameState);
    return gameState;
  }

  async updateGameState(id: number, updates: Partial<GameState>): Promise<GameState | undefined> {
    const gameState = this.gameStates.get(id);
    if (!gameState) return undefined;
    
    const updated = { ...gameState, ...updates, lastPlayed: new Date() };
    this.gameStates.set(id, updated);
    return updated;
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getUserProgress(userId: number): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async getProgressByModule(userId: number, moduleId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(
      and(eq(userProgress.userId, userId), eq(userProgress.moduleId, moduleId))
    );
  }

  async createProgress(progress: InsertUserProgress): Promise<UserProgress> {
    const [newProgress] = await db
      .insert(userProgress)
      .values(progress)
      .returning();
    return newProgress;
  }

  async updateProgress(id: number, updates: Partial<UserProgress>): Promise<UserProgress | undefined> {
    const [updated] = await db
      .update(userProgress)
      .set(updates)
      .where(eq(userProgress.id, id))
      .returning();
    return updated || undefined;
  }

  async getUserAchievements(userId: number): Promise<Achievement[]> {
    return await db.select().from(achievements).where(eq(achievements.userId, userId));
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const [newAchievement] = await db
      .insert(achievements)
      .values(achievement)
      .returning();
    return newAchievement;
  }

  async getGameState(userId: number, gameId: string): Promise<GameState | undefined> {
    const [gameState] = await db.select().from(gameStates).where(
      and(eq(gameStates.userId, userId), eq(gameStates.gameId, gameId))
    );
    return gameState || undefined;
  }

  async createGameState(gameState: InsertGameState): Promise<GameState> {
    const [newGameState] = await db
      .insert(gameStates)
      .values(gameState)
      .returning();
    return newGameState;
  }

  async updateGameState(id: number, updates: Partial<GameState>): Promise<GameState | undefined> {
    const [updated] = await db
      .update(gameStates)
      .set(updates)
      .where(eq(gameStates.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
