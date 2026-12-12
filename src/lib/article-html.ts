import sanitizeHtml from "sanitize-html";

export function cleanArticle(content: string): string {
  return sanitizeHtml(content, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "s", "u", "sub", "sup"],
    allowedAttributes: {
      a: ["href", "title"], img:["src","alt"], li:["data-list"],
      "*":["class"],
    },
    allowedClasses: {"*":["ql-*"]},
    allowedSchemes: ["http","https","mailto"],
    allowedSchemesByTag: {img:["http","https","data"]},
    exclusiveFilter: frame => frame.tag === "img" &&
      (!frame.attribs.src || (/^data:/i.test(frame.attribs.src) &&
        !/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/]+=*$/i.test(frame.attribs.src))),
    allowProtocolRelative: false,
  });
}
