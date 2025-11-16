import { serve } from "https://deno.land/std@cloupig.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationRequest {
  orderId: string;
  name: string;
  contactType: string;
  contactValue: string;
  productUrl: string;
  price: number;
  shippingPrice: number;
  total: number;
  timestamp: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const botToken = Deno.env.get('8138462799:AAFaf451LfJmRBOgjtb9iGsaXJmk2w_Ya-8');
    const chatId = Deno.env.get('5529867252');

    if (!botToken || !chatId) {
      console.error('Missing Telegram configuration');
      return new Response(
        JSON.stringify({ error: 'Telegram configuration missing' }),
        { 
          status: 500, 
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        }
      );
    }

    const data: NotificationRequest = await req.json();
    console.log('Sending notification for order:', data.orderId);

    // Format the message
    const message = `
📦 *New Order Received*

*Order ID:* #${data.orderId}
*Customer:* ${data.name}
*Contact:* ${data.contactType === 'whatsapp' ? 'WhatsApp' : 'Telegram'} - ${data.contactValue}

*Product Details:*
🔗 [View Product](${data.productUrl})
💰 Price: $${data.price.toFixed(2)}
📦 Shipping: $${data.shippingPrice.toFixed(2)}
*Total: $${data.total.toFixed(2)}*

🕐 ${new Date(data.timestamp).toLocaleString('en-US', { 
  dateStyle: 'medium', 
  timeStyle: 'short' 
})}
    `.trim();

    // Create inline keyboard button
    const keyboard = {
      inline_keyboard: [[
        {
          text: '👁️ View Order in Admin Panel',
          url: `${Deno.env.get('VITE_SUPABASE_URL')?.replace('/rest/v1', '')}/admin/orders/${data.orderId}`
        }
      ]]
    };

    // Send message to Telegram
    const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
    
    const response = await fetch(telegramApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
        reply_markup: keyboard,
        disable_web_page_preview: false,
      }),
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('Telegram API error:', result);
      return new Response(
        JSON.stringify({ error: 'Failed to send Telegram message', details: result }),
        { 
          status: 500, 
          headers: { 'Content-Type': 'application/json', ...corsHeaders }
        }
      );
    }

    console.log('Telegram notification sent successfully:', result);

    return new Response(
      JSON.stringify({ success: true, messageId: result.result?.message_id }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error('Error in send-telegram-notification:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
};

serve(handler);
