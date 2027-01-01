import { getChats } from '../api/chatApi'
import { ChatList } from '../components/chat/ChatList'
import { Conversation } from '../components/chat/Conversation'
import { PageHeader } from '../components/ui/PageHeader'
import { EmptyState, Loaded } from '../components/ui/States'
import { useData } from '../lib/useData'

/** On a computer the list and the chat are side by side. On a phone they are two pages. */
export function ChatPage({ id }: { id?: string }) {
  const result = useData(getChats)

  return (
    <>
      <div className={id ? 'hidden lg:block' : ''}>
        <PageHeader title="Chat" text="With parents of your students." />
      </div>
      <Loaded result={result} label="your chats">
        {(data) =>
          !data.allowed ? (
            <EmptyState title="Your school's plan does not include chat" text="Chat is part of Plus, Premium and the free trial. Your school can change its plan." />
          ) : (
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
              <div className={id ? 'hidden lg:block' : ''}>
                <ChatList data={data} current={id} />
              </div>
              {id ? (
                <Conversation key={id} id={id} />
              ) : (
                <div className="hidden lg:block">
                  <EmptyState title="Choose a chat" text="Or search for a parent to start a new one." />
                </div>
              )}
            </div>
          )
        }
      </Loaded>
    </>
  )
}
