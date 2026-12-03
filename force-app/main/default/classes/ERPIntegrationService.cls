public class ERPIntegrationService {

    public static String getInventory() {

        Http http = new Http();
        HttpRequest request = new HttpRequest();

        request.setEndpoint(
            'callout:Mock_ERP_API/api/inventory'
        );

        request.setMethod('GET');
        request.setTimeout(120000);

        HttpResponse response = http.send(request);

        if (response.getStatusCode() == 200) {
            return response.getBody();
        } else {
            throw new CalloutException(
                'ERP API Error: ' +
                response.getStatusCode() +
                ' - ' + response.getBody()
            );
        }
    }
}