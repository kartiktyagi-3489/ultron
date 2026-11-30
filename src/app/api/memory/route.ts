import { NextRequest, NextResponse } from 'next/server';
import { getAllMemories, addMemory, updateMemory, deleteMemory } from '@/lib/memoryStore';

export async function GET() {
  try {
    const memories = getAllMemories();
    return NextResponse.json({ success: true, memories });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch memories' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fact, category = 'general', source = 'Manual Entry' } = body;

    if (!fact || typeof fact !== 'string' || !fact.trim()) {
      return NextResponse.json(
        { success: false, error: 'Fact content is required' },
        { status: 400 }
      );
    }

    const newMemory = addMemory({
      fact: fact.trim(),
      category,
      source,
    });

    return NextResponse.json({ success: true, memory: newMemory });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add memory' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, fact, category } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Memory ID is required' },
        { status: 400 }
      );
    }

    const updated = updateMemory(id, { fact, category });
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Memory not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, memory: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update memory' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Memory ID is required' },
        { status: 400 }
      );
    }

    const deleted = deleteMemory(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Memory not found or could not be deleted' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete memory' },
      { status: 500 }
    );
  }
}
