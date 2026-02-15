"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group";
import TextareaAutosize from "react-textarea-autosize";
import { ArrowUp } from "lucide-react";
import { useRef } from "react";

interface ChatInput {
  handleChat: (message: string) => void;
}

export default function ChatInput({ handleChat }: ChatInput) {
  const inputGroupRef = useRef<HTMLTextAreaElement>(null);

  const handleInputGroupClick = () => {
    if (inputGroupRef.current) {
      inputGroupRef.current.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const message = inputGroupRef.current?.value.trim();
      if (message) {
        handleChat(message);
        if (inputGroupRef.current) {
          inputGroupRef.current.value = "";
        }
      }
    }
  };

  const handleClick = () => {
    const message = inputGroupRef.current?.value.trim();
    if (message) {
      handleChat(message);
      if (inputGroupRef.current) {
        inputGroupRef.current.value = "";
      }
    }
  };
  return (
    <div className="w-full h-full flex items-start">
      <InputGroup onClick={handleInputGroupClick}>
        <TextareaAutosize
          ref={inputGroupRef}
          data-slot="input-group-control"
          className="flex field-sizing-content min-h-8 w-full resize-none rounded-md bg-transparent px-3 py-2.5 text-base transition-[color,box-shadow] outline-none md:text-sm"
          placeholder="Ask, Search or Chat..."
          maxRows={3}
          onKeyDown={handleKeyDown}
        />

        <InputGroupAddon align="block-end">
          <InputGroupButton
            variant="default"
            size="icon-sm"
            className="ml-auto rounded-full"
            onClick={handleClick}
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
