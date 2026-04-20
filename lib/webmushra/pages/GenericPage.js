/*************************************************************************
         (C) Copyright AudioLabs 2017 

This source code is protected by copyright law and international treaties. This source code is made available to You subject to the terms and conditions of the Software License for the webMUSHRA.js Software. Said terms and conditions have been made available to You prior to Your download of this source code. By downloading this source code You agree to be bound by the above mentionend terms and conditions, which can also be found here: https://www.audiolabs-erlangen.de/resources/webMUSHRA. Any unauthorised use of this source code may result in severe civil and criminal penalties, and will be prosecuted to the maximum extent possible under law. 

**************************************************************************/

/**
* @class GenericPage
* @property {string} title the page title
* @property {string} the page content
*/
function GenericPage(_pageManager, _pageConfig, _session) {
  this.pageManager = _pageManager;
  this.pageConfig = _pageConfig;
  this.session = _session;
  this.title = _pageConfig.name;
  this.content = _pageConfig.content;
  this.language = _pageConfig.language;
  if (this.pageConfig.questionnaire === undefined) {
    this.pageConfig.questionnaire = [];
  }
}

/**
* Returns the page title.
* @memberof GenericPage
* @returns {string}
*/
GenericPage.prototype.getName = function () {
  return this.title;
};

/**
* Renders the page
* @memberof GenericPage
*/
GenericPage.prototype.render = function (_parent) {
    _parent.append(this.content);

    if (this.pageConfig.questionnaire.length > 0) {
      var table = $("<table align='center'></table>");
      _parent.append(table);

      for (var i = 0; i < this.pageConfig.questionnaire.length; ++i) {
        var element = this.pageConfig.questionnaire[i];
        if (element.type === "choice_with_other") {
          var td = $("<td></td>");
          table.append($("<tr></tr>").append(
            $("<td><strong>" + element.label + "</strong></td>"),
            td
          ));

          for (var j = 0; j < element.response.length; ++j) {
            var response = element.response[j];
            var id = element.name + "_" + response.value;
            td.append($("<label for='" + id + "'>" + response.label + "</label>"));
            td.append($("<input type='radio' name='" + element.name + "__response' id='" + id + "' value='" + response.value + "' />"));
          }

          table.append($("<tr><td></td><td><input id='" + element.name + "_other_text' maxlength='120' placeholder='" + element.otherPlaceholder + "' /></td></tr>"));
        } else if (element.type === "text") {
          table.append($("<tr><td><strong>" + element.label + "</strong></td><td><input id='" + element.name + "' /></td></tr>"));
        }
      }
      $.mobile.activePage.trigger('create');
    }
    return;
};

/**
* Saves the page
* @memberof GenericPage
*/
GenericPage.prototype.save = function () {
  if (!this.session || this.pageConfig.questionnaire.length === 0) {
    return;
  }

  for (var i = 0; i < this.pageConfig.questionnaire.length; ++i) {
    var element = this.pageConfig.questionnaire[i];
    if (element.type === "choice_with_other") {
      this.storeParticipantResponse(element.name, $("input[name='" + element.name + "__response']:checked").val());
      this.storeParticipantResponse(element.name + "_other_text", $("#" + element.name + "_other_text").val());
    } else if (element.type === "text") {
      this.storeParticipantResponse(element.name, $("#" + element.name).val());
    }
  }
};

GenericPage.prototype.storeParticipantResponse = function (_name, _response) {
  for (var i = 0; i < this.session.participant.name.length; ++i) {
    if (this.session.participant.name[i] === _name) {
      this.session.participant.response[i] = _response;
      return;
    }
  }
  this.session.participant.name[this.session.participant.name.length] = _name;
  this.session.participant.response[this.session.participant.response.length] = _response;
};
