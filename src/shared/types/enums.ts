export type PriorityLevel =
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL"
    | "URGENT";

export type FileStatus =
    | "PROCESSING"
    | "UPLOADED"
    | "FAILED"
    | "DELETED"
    | "ARCHIVED";

// removed FileVisibility; file access derived from target mapping

// Match backend FileTargetType exactly
export type FileTargetType =
    | "PROJECT"
    | "USER"
    | "CONVERSATION";

// Updated to match backend Visibility enum
export type Visibility =
    | "GLOBAL"
    | "PROJECT";



export type ProjectStatus =
    | "NOT_STARTED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "ON_HOLD"
    | "CANCELLED";

export type RoleScope =
    | "GLOBAL"
    | "PROJECT";

export type TaskStatus =
    | "TO_DO"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED";

export type MemberStatus =
    | "ACTIVE"
    | "INACTIVE"
    | "PENDING"
    | "BLOCKED"
    | "DELETED";

export type RoleDefault =
    | "MANAGER"
    | "USER"
    | "MEMBER"
    | "ADMIN";

// Match backend ReactionType enum exactly
export type ReactionType =
    | "LIKE"
    | "LOVE"
    | "HAHA"
    | "WOW"
    | "SAD"
    | "ANGRY";

// Match backend MessageStatus enum
export type MessageStatus =
    | "SENT"
    | "DELIVERED"
    | "READ"
    | "DELETED"
    | "SENDING"; // Client-side only

// Match backend ConversationType enum
export type ConversationType =
    | "DIRECT"
    | "GROUP"
    | "PROJECT"
    | "BROADCAST"
    | "UNKNOWN";
