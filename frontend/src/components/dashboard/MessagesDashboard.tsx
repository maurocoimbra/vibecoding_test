"use client";

import { useMutation, useQuery } from "@apollo/client";
import { useState } from "react";
import { CREATE_MESSAGE, GET_LATEST_MESSAGES } from "~/graphql/queries";
import type {
  CreateMessageMutation,
  GetLatestMessagesQuery,
} from "~/generated/graphql";

export default function MessagesDashboard() {
  const [isCreatingMessage, setIsCreatingMessage] = useState(false);
  const [messageContent, setMessageContent] = useState("");
  const [messageFeedback, setMessageFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    data: messagesData,
    loading: messagesLoading,
    error: messagesError,
    refetch: refetchMessages,
  } = useQuery<GetLatestMessagesQuery>(GET_LATEST_MESSAGES, {
    variables: { limit: 10 },
  });
  const [createMessage] = useMutation<CreateMessageMutation>(CREATE_MESSAGE);

  const handleCreateMessage = async () => {
    const trimmedContent = messageContent.trim();
    if (!trimmedContent) {
      setMessageFeedback({
        type: "error",
        text: "Please enter a message before creating.",
      });
      return;
    }

    setIsCreatingMessage(true);
    setMessageFeedback(null);

    try {
      const result = await createMessage({
        variables: {
          input: {
            content: trimmedContent,
          },
        },
      });
      if (result.data?.createMessage) {
        setMessageFeedback({
          type: "success",
          text: "Message created successfully!",
        });
        setMessageContent("");
        refetchMessages();
      }
    } catch (error) {
      setMessageFeedback({
        type: "error",
        text:
          error instanceof Error ? error.message : "Failed to create message",
      });
    } finally {
      setIsCreatingMessage(false);
    }
  };

  if (messagesLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-700">
          Loading messages...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">
          Create Message
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={messageContent}
            onChange={(event) => setMessageContent(event.target.value)}
            placeholder="Type your message"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            disabled={isCreatingMessage}
          />
          <button
            onClick={handleCreateMessage}
            disabled={isCreatingMessage || !messageContent.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isCreatingMessage ? "Creating..." : "Create Message"}
          </button>
        </div>
      </div>

      {messageFeedback && (
        <div
          className={`rounded-xl p-4 ${
            messageFeedback.type === "success"
              ? "border border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border border-rose-300 bg-rose-50 text-rose-800"
          }`}
        >
          {messageFeedback.text}
        </div>
      )}

      {messagesError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-800">
          Failed to load GraphQL data: {messagesError.message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-1 text-lg font-semibold text-slate-900">
          Recent Messages
        </h3>
        <p className="mb-4 text-sm text-slate-500">
          Latest messages created through GraphQL
        </p>

        {!messagesData?.latestMessages?.length ? (
          <p className="rounded-xl border border-dashed border-slate-300 py-10 text-center text-slate-500">
            No messages yet
          </p>
        ) : (
          <div className="space-y-3">
            {messagesData.latestMessages.map(
              (item) =>
                item && (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">
                        {item.content}
                      </p>
                      <p className="text-sm text-slate-500">
                        {item.createdAt &&
                          new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ),
            )}
          </div>
        )}
      </div>
    </>
  );
}
