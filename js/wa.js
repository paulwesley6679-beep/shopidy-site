/* Contextual WhatsApp links. One place for the number and the message wording.
   The wording below is a DRAFT pending Idy's approval (see docs/CONTENT-REGISTER.md).
   Not yet used by any page: Stage 2 onward uses it. Nothing here touches payments. */
(function (root) {
  var NUMBER = '2348168784078';
  var MAX = 80;
  var clean = function (v) { return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX); };

  var MESSAGES = {
    general:           function () { return "Hi SHOPIDY! I'd like to ask a question."; },
    guidance:          function () { return "Hi SHOPIDY! I'm not sure which training or service is right for me. Can you guide me?"; },
    course_ng:         function (p) { return "Hi SHOPIDY! I'm interested in the " + clean(p.course) + (p.format ? ' ' + clean(p.format) : '') + " training. I have a question before I pay."; },
    course_intl:       function (p) { return "Hi SHOPIDY! I'm outside Africa and I'd like the private one-on-one programme covering both 1688 and Pinduoduo. Please tell me how to book and pay."; },
    gadget:            function () { return "Hi SHOPIDY! I'd like to know more about the Gadget Importation training."; },
    procurement_ng:    function (p) { return "Hi SHOPIDY! I'd like to start a procurement order" + (p.level ? ' (Level ' + clean(p.level) + ')' : '') + '.'; },
    procurement_intl:  function () { return "Hi SHOPIDY! I'm outside Africa and I'd like an international quote for procurement. Please tell me how it works for my country."; }
  };

  function message(context, params) {
    var f = Object.prototype.hasOwnProperty.call(MESSAGES, context) ? MESSAGES[context] : MESSAGES.general;
    return f(params || {});
  }
  function url(context, params) { return 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(message(context, params)); }

  var api = { NUMBER: NUMBER, message: message, url: url, contexts: Object.keys(MESSAGES) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ShopidyWA = api;
})(typeof window !== 'undefined' ? window : this);