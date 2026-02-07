"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group";
import TextareaAutosize from "react-textarea-autosize";
import { ArrowUp } from "lucide-react";
import { useRef } from "react";

export default function ChatInput() {
  const inputGroupRef = useRef<HTMLTextAreaElement>(null);

  const handleInputGroupClick = () => {
    if (inputGroupRef.current) {
      inputGroupRef.current.focus();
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
        />

        <InputGroupAddon align="block-end">
          <InputGroupButton
            variant="default"
            size="icon-sm"
            className="ml-auto rounded-full"
          >
            <ArrowUp />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
