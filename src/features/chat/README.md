# Chat Module

Module chat hoàn chỉnh cho ứng dụng FlowX với các tính năng:

## Tính năng chính

### 1. Quản lý cuộc trò chuyện
- ✅ Tạo cuộc trò chuyện nhóm
- ✅ Cập nhật thông tin cuộc trò chuyện (tên, nền)
- ✅ Xóa cuộc trò chuyện
- ✅ Xem danh sách cuộc trò chuyện

### 2. Tin nhắn
- ✅ Gửi tin nhắn văn bản
- ✅ Gửi tin nhắn với file đính kèm
- ✅ Xem tin nhắn theo thời gian thực
- ✅ Typing indicator với hiển thị user đang typing
- ✅ Trạng thái tin nhắn (đã gửi, đã đọc)
- ✅ Reply/Quote messages
- ✅ Edit messages
- ✅ Delete messages
- ✅ Search messages trong conversation
- ✅ Pin/Unpin messages
- ✅ Reactions (emoji reactions)

### 3. Thành viên
- ✅ Quản lý thành viên trong cuộc trò chuyện
- ✅ Thêm/xóa thành viên
- ✅ Phân quyền thành viên
- ✅ Admin có thể xóa thành viên khác
- ✅ Thành viên có thể rời nhóm
- ✅ Bảo vệ admin cuối cùng (không thể rời nếu là admin duy nhất)

### 4. Giao diện
- ✅ Widget chat có thể thu gọn
- ✅ Cửa sổ chat toàn màn hình
- ✅ Danh sách cuộc trò chuyện
- ✅ Modal cài đặt cuộc trò chuyện
- ✅ Modal tạo nhóm chat
- ✅ Notification toast cho thông báo
- ✅ Modal quản lý thành viên
- ✅ **Responsive design** cho mobile và desktop
- ✅ **Skeleton loading** cho conversation list và messages
- ✅ **Error boundary** để xử lý lỗi gracefully
- ✅ **Improved notifications** với multiple types
- ✅ **Better loading states** và user feedback
- ✅ **Smooth animations** với Framer Motion
- ✅ **Sound notifications** cho tin nhắn mới
- ✅ **Message search box** với keyboard navigation
- ✅ **Edit message modal** với auto-focus
- ✅ **Pinned messages banner** với navigation

## Cấu trúc thư mục

```
src/features/chat/
├── components/           # Các component UI
│   ├── ChatDemo.tsx     # Component demo để test
│   ├── ChatManager.tsx  # Quản lý chat chính
│   ├── ChatWidget.tsx   # Widget chat
│   ├── ChatWindow.tsx   # Cửa sổ chat
│   ├── ChatInput.tsx    # Input gửi tin nhắn với reply & file upload
│   ├── MessageList.tsx  # Danh sách tin nhắn
│   ├── MessageBubble.tsx # Bubble tin nhắn với reactions & reply
│   ├── MessageReactions.tsx # Component reactions cho tin nhắn
│   ├── MessageReplyBadge.tsx # Badge hiển thị reply
│   ├── ReplyPreview.tsx # Preview tin nhắn đang reply
│   ├── EditMessageModal.tsx # Modal edit tin nhắn
│   ├── MessageSearchBox.tsx # Search box cho messages
│   ├── TypingIndicator.tsx # Typing indicator
│   ├── PinnedMessages.tsx # Pinned messages banner
│   ├── AnimatedMessage.tsx # Message với animations
│   ├── ConversationList.tsx # Danh sách cuộc trò chuyện
│   ├── ChatSidebar.tsx  # Sidebar chat
│   ├── MemberManagement.tsx # Quản lý thành viên
│   ├── GroupChatCreateModal.tsx # Modal tạo nhóm
│   ├── ConversationSettingsModal.tsx # Modal cài đặt
│   └── NotificationToast.tsx # Toast thông báo
├── hooks/               # Custom hooks
│   └── useWebSocketMessaging.ts
├── pages/               # Trang chat
├── services/            # API services
│   ├── conversation.service.ts
│   ├── member.service.ts
│   ├── message.service.ts
│   └── reaction.service.ts # Service cho reactions
├── stores/              # State management (Zustand)
├── types/               # TypeScript types
│   ├── conversation.ts
│   ├── member.ts
│   ├── message.ts
│   ├── message-page.ts
│   └── reaction.ts      # Types cho reactions
└── utils/               # Utilities
```

## Sử dụng

### 1. Thêm ChatDemo vào ứng dụng

```tsx
import { ChatDemo } from './features/chat';

function App() {
  return (
    <div>
      {/* Nội dung ứng dụng */}
      <ChatDemo />
    </div>
  );
}
```

### 2. Sử dụng ChatManager

```tsx
import { ChatManager } from './features/chat';

function MyComponent() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <ChatManager
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
    />
  );
}
```

### 3. Sử dụng stores

```tsx
import { useConversationStore, useMessageStore } from './features/chat';

function MyComponent() {
  const { conversations, createConversation } = useConversationStore();
  const { messages, sendMessage } = useMessageStore();

  // Sử dụng các functions từ stores
}
```

## API Endpoints

### Conversations
- `POST /api/conversations` - Tạo cuộc trò chuyện
- `GET /api/conversations` - Lấy danh sách cuộc trò chuyện
- `GET /api/conversations/{id}` - Lấy thông tin cuộc trò chuyện
- `PUT /api/conversations/{id}` - Cập nhật cuộc trò chuyện
- `DELETE /api/conversations/{id}` - Xóa cuộc trò chuyện

### Messages
- `POST /api/messages` - Gửi tin nhắn
- `GET /api/messages/{conversationId}` - Lấy tin nhắn
- `PUT /api/messages/{id}` - Cập nhật tin nhắn
- `DELETE /api/messages/{id}` - Xóa tin nhắn

### Members
- `POST /api/members/add` - Thêm thành viên
- `GET /api/members/conversations/{conversationId}` - Lấy thành viên
- `GET /api/members/conversations/{conversationId}/current` - Lấy thông tin thành viên hiện tại
- `PATCH /api/members/remove/{id}` - Xóa thành viên
- `PATCH /api/members/leave/{id}` - Rời nhóm

## WebSocket Events

- `conversations/new` - Cuộc trò chuyện mới
- `conversations/delete/{id}` - Xóa cuộc trò chuyện
- `messages/new/{conversationId}` - Tin nhắn mới
- `messages/update/{conversationId}` - Cập nhật tin nhắn
- `messages/delete/{conversationId}` - Xóa tin nhắn
- `typing/{conversationId}` - Typing indicator

## Database Schema

### Conversation Table
```sql
CREATE TABLE conversation (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    background TEXT,
    conversation_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);
```

### Message Table
```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY,
    conversation_id UUID NOT NULL,
    sender_id UUID NOT NULL,
    content TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'SENT',
    has_file BOOLEAN DEFAULT FALSE,
    file_ids JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP
);
```

### Conversation Member Table
```sql
CREATE TABLE conversation_member (
    id UUID PRIMARY KEY,
    conversation_id UUID NOT NULL,
    user_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL,
    joined_at TIMESTAMP NOT NULL,
    read_at TIMESTAMP,
    UNIQUE(conversation_id, user_id)
);
```

## Cải thiện UI/UX mới

### 🎨 **Responsive Design**
- **Mobile-first**: Tối ưu cho mobile với breakpoints responsive
- **Adaptive layouts**: Chat window tự động điều chỉnh theo kích thước màn hình
- **Touch-friendly**: Buttons và inputs được tối ưu cho touch interaction

### ⚡ **Loading States**
- **Skeleton loading**: ConversationSkeleton và MessageSkeleton cho loading mượt mà
- **Progressive loading**: Hiển thị content từng phần khi load
- **Smart loading**: Chỉ hiển thị loading khi cần thiết

### 🛡️ **Error Handling**
- **Error Boundary**: ChatErrorBoundary để catch và xử lý lỗi gracefully
- **Improved error messages**: Thông báo lỗi rõ ràng và hữu ích
- **Retry mechanisms**: Nút thử lại cho các action failed

### 🔔 **Notifications**
- **Multiple notification types**: Success, error, warning, info
- **NotificationContainer**: Quản lý multiple notifications
- **Auto-dismiss**: Tự động ẩn notifications sau thời gian nhất định
- **Action buttons**: Có thể thêm action buttons trong notifications

### ♿ **Accessibility**
- **ARIA labels**: Đầy đủ labels cho screen readers
- **Keyboard navigation**: Hỗ trợ điều hướng bằng keyboard
- **Focus management**: Focus được quản lý properly
- **Color contrast**: Đảm bảo contrast ratio phù hợp

## Lưu ý

1. **Loại bỏ projectId**: Module chat đã được cập nhật để loại bỏ hoàn toàn field `projectId`, giúp conversations độc lập với projects.

2. **Hard Delete Members**: Đã chuyển từ soft delete (sử dụng `ConversationMemberStatus`) sang hard delete. Khi member rời nhóm hoặc bị xóa, record sẽ bị xóa vĩnh viễn khỏi database.

3. **Database Migrations**: 
   - `V2__Remove_Conversation_ProjectId.sql` - Xóa field projectId
   - `V3__Remove_ConversationMember_Status.sql` - Xóa status column

4. **WebSocket**: Đảm bảo WebSocket service đang chạy để có trải nghiệm real-time.

5. **File Upload**: Cần cấu hình file service để upload file đính kèm.

6. **Quyền Admin**: Chỉ admin mới có thể xóa thành viên khác. Admin cuối cùng không thể rời nhóm.

7. **Thông báo**: Hệ thống có toast notification để hiển thị thông báo thành công/lỗi.

8. **Performance**: Đã tối ưu hóa để giảm re-renders và cải thiện performance.

9. **Code Quality**: Đã loại bỏ code trùng lặp và cải thiện maintainability.

## Testing

Sử dụng `ChatDemo` component để test toàn bộ tính năng chat:

```tsx
import { ChatDemo } from './features/chat';

// Thêm vào component chính để test
<ChatDemo />
```
