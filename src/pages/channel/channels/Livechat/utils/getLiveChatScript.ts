export const getLiveChatScript = (sdkPath: string, scriptData: any) => {
  const rawScript = `<script>
        (function(d, t) {
          var g = d.createElement(t),
              s = d.getElementsByTagName(t)[0];
          g.src = '${window.location.origin}${sdkPath}';
          g.defer = true;
          g.async = true;
          s.parentNode.insertBefore(g, s);
          g.onload = function() {
            window.liveChatSDK.run({
              tenantId: "${scriptData.tenantId}",
              websiteToken: "${scriptData.websiteToken}",
              welcomeTitle: "${scriptData.welcomeTitle}",
              welcomeTagline: "${scriptData.welcomeTagline}",
              widgetColor: "${scriptData.widgetColor}"
            });
          };
        })(document, "script");
      </script>`;

  const encoded = btoa(unescape(encodeURIComponent(rawScript)));
  return `<script>
        (function(){
          const script = decodeURIComponent(escape(atob("${encoded}")));
          document.write(script);
        })();
      </script>`;
};
