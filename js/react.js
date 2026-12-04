// React without a build step: htm turns html`...` templates into React elements.
import { createContext, createElement, Fragment, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import htm from "htm";

export const html = htm.bind(createElement);
export { createContext, Fragment, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState };
