"use client";
import { JsonView, darkStyles } from "react-json-view-lite";
import "react-json-view-lite/dist/index.css";
export default function View({ data }: { data: any }) {
  return <JsonView data={data} style={darkStyles} />;
}
