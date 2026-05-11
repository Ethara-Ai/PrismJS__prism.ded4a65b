import prism from '../../global.js';
import { isActive } from '../../shared/dom-util.js';

/**
 *
 * @param {ChildNode} child
 * @returns {child is Element}
 */
function isElement (child) {
	return child.nodeType === 1;
}

/**
 *
 * @param {ChildNode} child
 * @returns {child is Text}
 */
function isText (child) {
	return child.nodeType === 3;
}

/** @type {import('../../types.d.ts').PluginProto<'keep-markup'>} */
const Self = {
	id: 'keep-markup',
	optional: 'normalize-whitespace',
 effect (Prism) {
 	return Prism.hooks.add({
 		'before-highlight': env => {
 			if (!env.element.children.length) {
 				return;
 			}

 			if (!isActive(env.element, 'keep-markup', true)) {
 				return;
 			}

 			const dropTokens = isActive(env.element, 'drop-tokens', false);
 			function shouldKeep (element) {
 				if (
 					dropTokens &&
 					element.nodeName.toLowerCase() === 'span' &&
 					element.classList.contains('token')
 				) {
 					return false;
 				}
 				return true;
 			}

 			let pos = 0;
 			const data = [];

 			function processElement (element) {
 				if (!shouldKeep(element)) {
 					processChildren(element);
 					return;
 				}

 				const o = {
 					element,
 					posOpen: pos,
 					posClose: NaN,
 				};
 				data.push(o);

 				processChildren(element);

 				o.posClose = pos;
 			}

 			function processChildren (element) {
 				for (let i = 0, l = element.childNodes.length; i < l; i++) {
 					const child = element.childNodes[i];
 					if (isElement(child)) {
 						processElement(child);
 					}
 					else if (isText(child)) {
 						pos += child.data.length;
 					}
 				}
 			}
 			processChildren(env.element);

 			if (data.length) {
 				env.markupData = data;
 			}
 		},
 		'after-highlight': env => {
 			const data = env.markupData ?? [];
 			if (data.length) {
 				const walk = (elt, nodeState) => {
 					for (let i = 0, l = elt.childNodes.length; i < l; i++) {
 						const child = elt.childNodes[i];

 						if (isElement(child)) {
 							walk(child, nodeState);
 						}
 						else if (isText(child)) {
 							if (
 								!nodeState.start &&
 								nodeState.pos + child.data.length > nodeState.node.posOpen
 							) {
 								nodeState.start = [
 									child,
 									nodeState.node.posOpen - nodeState.pos,
 								];
 							}
 							if (
 								nodeState.start &&
 								nodeState.pos + child.data.length >= nodeState.node.posClose
 							) {
 								nodeState.end = [
 									child,
 									nodeState.node.posClose - nodeState.pos,
 								];
 							}

 							nodeState.pos += child.data.length;
 						}

 						if (nodeState.start && nodeState.end) {
 							const range = document.createRange();
 							range.setStart(...nodeState.start);
 							range.setEnd(...nodeState.end);
 							nodeState.node.element.innerHTML = '';
 							nodeState.node.element.appendChild(range.extractContents());
 							range.insertNode(nodeState.node.element);
 							range.detach();

 							return false;
 						}
 					}
 					return true;
 				};

 				data.forEach(node => {
 					walk(env.element, { node, pos: 0 });
 				});
 				env.highlightedCode = env.element.innerHTML;
 			}
 		},
 	});
 },
};

export default Self;

prism.pluginRegistry.add(Self);

/**
 * @typedef {object} NodeData
 * @property {Element} element
 * @property {number} posOpen
 * @property {number} posClose
 */

/**
 * @typedef {[node: Text, pos: number]} End
 */

/**
 * @typedef {object} NodeState
 * @property {NodeData} node
 * @property {number} pos
 * @property {End} [start]
 * @property {End} [end]
 */
