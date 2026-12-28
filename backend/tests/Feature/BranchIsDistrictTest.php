<?php

namespace Tests\Feature;

use App\Models\Branch;
use Database\Seeders\BranchSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BranchIsDistrictTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_district_resolves_to_the_branch_of_that_district(): void
    {
        $this->seed(BranchSeeder::class);

        $this->assertSame('Kathmandu', Branch::forDistrict('Bagmati', 'Kathmandu')->district);
        $this->assertSame('Bhaktapur', Branch::forDistrict('Bagmati', ' bhaktapur ')->district);   // case / spaces do not matter
        $this->assertSame('Pokhara Branch', Branch::forDistrict('Gandaki', 'Kaski')->name);        // existing branch matched by its district
    }

    public function test_an_unknown_district_gets_its_own_branch_once(): void
    {
        $a = Branch::forDistrict('Bagmati', 'Dhading');
        $b = Branch::forDistrict('Bagmati', 'dhading');

        $this->assertSame('Dhading Branch', $a->name);
        $this->assertTrue($a->is($b));
        $this->assertSame(1, Branch::where('district', 'Dhading')->count());
    }

    public function test_overseas_members_share_one_branch_and_a_missing_district_has_none(): void
    {
        $this->assertTrue(Branch::forDistrict('Overseas', null)->is(Branch::forDistrict('Overseas', 'Dubai')));
        $this->assertNull(Branch::forDistrict('Bagmati', ''));
    }
}
