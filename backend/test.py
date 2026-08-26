import asyncio, sys, os
sys.path.insert(0, os.getcwd())
try:
    from app.config import get_settings
    from app.services.indian_kanoon import IKanoonClient
    from datetime import date, timedelta
    async def main():
        settings = get_settings()
        client = IKanoonClient(settings.indian_kanoon_api_key)
        one_year_ago = (date.today() - timedelta(days=365)).strftime('%d-%m-%Y')
        print('Query:', '\"Commercial Courts Act\" \"written statement\"')
        print('Doctypes:', 'bombay')
        print('From date:', one_year_ago)
        res = await client.search('\"Commercial Courts Act\" \"written statement\"', doctypes='bombay', from_date=one_year_ago)
        docs = res.get('docs', [])
        print('Docs count:', len(docs))
    asyncio.run(main())
except Exception as e:
    print(e)
