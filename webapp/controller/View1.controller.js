sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/FeedListItem",
    "sap/ui/core/IconPool",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/HTML",    
    "com/tco/chatbot/libs/markdown-it.min"
],
function (Controller,FeedListItem,IconPool,JSONModel,HTML,mrk) {
    "use strict";

    return Controller.extend("com.tco.chatbot.controller.View1", {
        onInit: function () {
            this.md = markdownit();
            this.oChatBox = this.getView().byId("chatBox");
            this.oBusyDialog = new sap.m.BusyDialog({
                title:"Please Wait",
                text:"Thinking..."
            });
            var oTextArea = this.getView().byId("userInput");
            oTextArea.attachBrowserEvent("keydown",this.handleKeyDown.bind(this));
            var formData1 = {"request_json":"Give me vacation policy"};
            this.getOwnerComponent().getModel().create("/PayloadSet",formData1, {
                success: function(oData) {
                    that.oBusy.close();
                    debugger;     
                },
                error: function(oErr) {
                    that.oBusy.close();
                }
            });
        },
        handleKeyDown: function (oEvent) {
            // Check if the key pressed is Enter (keyCode 13)
            if (oEvent.which === 13 && !oEvent.shiftKey) {
                oEvent.preventDefault(); // Prevent default behavior of Enter key      
                var oTextArea = this.getView().byId("userInput");
                var sUserMessage = oTextArea.getValue().trim(); // Trim the message to remove extra spaces
                if (sUserMessage !== "") {
                    // Add user's message to the chat
                    this._addMessage(sUserMessage, "User");

                    // Clear the TextArea after sending the message
                    oTextArea.setValue("");
                    // Prepare the data for the POST request
                    var oRequestData = {
                        chat_history: [],
                        question: [sUserMessage] // User query in the specified format
                    };
                    this.oBusyDialog.open();
                    // Send the POST request
                    this._sendPostRequest(oRequestData);

                }
            }
        },
        
        _sendPostRequest: function (oRequestData) {
            var that = this;
            that.oBusyDialog.open();
            fetch('http://localhost:3001/proxy', {
                method: 'POST',                     // HTTP method: 'POST' for sending data
                headers: {
                  'Content-Type': 'application/json' // Specify the content type as JSON
                },
                body: JSON.stringify(oRequestData)
              })
              .then(response => response.json())    // Parse the response JSON when it arrives
              .then(data => { debugger; that.oBusyDialog.close(); console.log(data)
                this._addMessage(data.output, "Bot");
              })      // Log the response data in the console
              .catch(error => console.error('Error:', error));  // Catch any errors and log them
              
        },
        
        _addMessage: async function (sMessage, sSender) {
            var oChatBox = this.oChatBox;
        
            if (sSender === "Bot") {
                // Convert markdown to HTML
                var htmlContent = this.md.render(sMessage);
        
                // Add bot icon only once at the beginning
                var oHtmlContentIcon = new HTML({
                    content: '<img src="/libs/tcoLogo.jpg" width="50" height="50"></img>'
                });
                oChatBox.addItem(oHtmlContentIcon);        
                // Add an HTML control for displaying streaming content
                var oHtmlContent = new HTML({
                    content: ""
                });
                oChatBox.addItem(oHtmlContent).addStyleClass("botMessage");
                let currentCharIndex = 0;
            let typingSpeed = 4; // Speed in milliseconds
            let finalHTML = "";

            // Create a div element to store and progressively display the text
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = htmlContent;
            const allText = tempDiv.innerText; // Extracts plain text (ignores HTML tags)
            
            var contentDiv = $("<div>").html(htmlContent); // Wrap the HTML in a jQuery object
            var elements = contentDiv.contents();
            // Function to display each character with a typing effect
            const typeCharacter = () => {
                if (currentCharIndex < allText.length) {
                    // Add one character at a time to finalHTML
                    finalHTML += allText[currentCharIndex++];
                    oHtmlContent.setContent(`<pre style="white-space: pre-wrap;">${finalHTML}</pre>`);
                    
                    setTimeout(typeCharacter, typingSpeed);
                } else {
                    // Once all the text is rendered, show full HTML content
                    oHtmlContent.setContent(htmlContent);
                }
            };
            typeCharacter();
        
               
            } else {
                // Handle User message
                var oUserMessage = new sap.m.FeedListItem({
                    text: sMessage,
                    sender: sSender
                }).addStyleClass("userMessage");
                oChatBox.addItem(oUserMessage);
            }
        }
        
    });
});