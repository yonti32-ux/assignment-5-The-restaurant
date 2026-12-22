const dishes = new Map([
  ['1', { dish: 'עוגת גזר', nuts: true, answer: 'כן — יש בה אגוזי מלך.' }],
  ['2', { dish: 'סלט ירקות', nuts: false, answer: 'לא — אין בו אגוזים.' }],
  ['3', { dish: 'עוגיות שיבולת שועל', nuts: true, answer: 'כן — יש בהן אגוזי לוז.' }],
]);

const corsHeaders = { 'Access-Control-Allow-Origin': '*' };

export default {
  fetch(request) {
    if (request.method !== 'GET') {
      return Response.json({ error: 'אפשר לשלוח רק בקשת GET.' }, {
        status: 405,
        headers: { ...corsHeaders, Allow: 'GET' },
      });
    }

    const { searchParams } = new URL(request.url);
    const dish = dishes.get(searchParams.get('dish'));

    if (!dish) {
      return Response.json({ error: 'המנה לא נמצאה. אפשר לבחור מנה 1, 2 או 3.' }, {
        status: 404,
        headers: corsHeaders,
      });
    }

    return Response.json(dish, { headers: corsHeaders });
  },
};
