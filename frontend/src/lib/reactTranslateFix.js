/**
 * Google Translate wraps text nodes in <font> tags. React then crashes with
 * "Failed to execute 'removeChild' / 'insertBefore' on 'Node'" when it updates translated text.
 * These two guards (a well-known workaround) keep React running. Import once in main.jsx.
 */
if (typeof Node === 'function' && Node.prototype) {
  const origRemove = Node.prototype.removeChild
  Node.prototype.removeChild = function removeChild(child) {
    if (child.parentNode !== this) {
      console.warn('removeChild skipped (page was changed by the translator)')
      return child
    }
    return origRemove.call(this, child)
  }
  const origInsert = Node.prototype.insertBefore
  Node.prototype.insertBefore = function insertBefore(newNode, ref) {
    if (ref && ref.parentNode !== this) {
      console.warn('insertBefore skipped (page was changed by the translator)')
      return newNode
    }
    return origInsert.call(this, newNode, ref)
  }
}
